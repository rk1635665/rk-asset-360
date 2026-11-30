import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { stubElementSizeForVirtualLists } from '@/__mocks__/layout';
import { createWrapper, makeHostApi, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { ActivityInfo } from '@/domain/models';

import { ActivitiesPanel } from './ActivitiesPanel';

const PUMP = ref('pump');

describe(ActivitiesPanel.name, () => {
  stubElementSizeForVirtualLists();
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  describe('overview card', () => {
    it('lists the newest activities with status and opens the full table in a dialog', async () => {
      services.activities.listForAsset.mockResolvedValue(
        listing([
          { ref: ref('wo-1'), name: 'REPLACE SEAL', sourceId: 'WO-1', startTime: '2026-11-01T08:00:00Z' },
          { ref: ref('wo-0'), name: 'Inspect', startTime: '2026-10-01T08:00:00Z', endTime: '2026-10-01T10:00:00Z' },
        ])
      );
      services.activities.countForAsset.mockResolvedValue(18);
      const api = makeHostApi();
      render(<ActivitiesPanel asset={PUMP} />, {
        wrapper: createWrapper({ services, api, initialState: stateWithAsset('pump') }),
      });

      const list = await screen.findByRole('list', { name: 'Recent activities' });
      expect(within(list).getByText('Replace seal')).toBeInTheDocument();
      expect(within(list).getByText('No end date')).toBeInTheDocument();
      expect(within(list).getByText('Completed')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Load more/ })).not.toBeInTheDocument();

      await userEvent.click(await screen.findByRole('button', { name: 'View all 18 activities' }));

      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(
        expect.stringContaining('"dialog":"activities"')
      );
    });
  });

  describe('full table', () => {
    it('shows activities in a table with dates, duration and status', async () => {
      services.activities.listForAsset.mockResolvedValue(
        listing([
          { ref: ref('wo-1'), name: 'REPLACE SEAL', sourceId: 'WO-1', startTime: '2026-11-01T08:00:00Z' },
          { ref: ref('wo-0'), name: 'Inspect', startTime: '2026-10-01T08:00:00Z', endTime: '2026-10-01T10:00:00Z' },
          { ref: ref('wo-9'), name: 'Overhaul', scheduledStartTime: '2027-02-01T08:00:00Z' },
        ])
      );
      services.activities.countForAsset.mockResolvedValue(3);
      render(<ActivitiesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

      const table = await screen.findByRole('table', { name: 'Activities' });
      expect(within(table).getByText('Replace seal')).toBeInTheDocument();
      expect(within(table).getByText('WO-1')).toBeInTheDocument();
      expect(within(table).getByText('2 h')).toBeInTheDocument();
      expect(within(table).getByText('Planned')).toBeInTheDocument();
    });

    it('pages through activities instead of loading more', async () => {
      const many: ActivityInfo[] = Array.from({ length: 12 }, (_, index) => ({
        ref: ref(`a${index}`),
        name: `Activity ${index}`,
        startTime: new Date(Date.UTC(2026, 0, 31) - index * 86_400_000).toISOString(),
      }));
      services.activities.listForAsset.mockResolvedValue(listing(many));
      render(<ActivitiesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

      const table = await screen.findByRole('table', { name: 'Activities' });
      expect(within(table).getByText('Activity 0')).toBeInTheDocument();
      expect(within(table).queryByText('Activity 11')).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: /next/i }));

      expect(await within(table).findByText('Activity 11')).toBeInTheDocument();
      expect(within(table).queryByText('Activity 0')).not.toBeInTheDocument();
    });

    it('filters by status and syncs the filter to the host', async () => {
      services.activities.listForAsset.mockResolvedValue(
        listing([
          { ref: ref('done'), name: 'Inspect', startTime: '2026-10-01T08:00:00Z', endTime: '2026-10-02T08:00:00Z' },
          { ref: ref('open'), name: 'Replace seal', startTime: '2026-11-01T08:00:00Z' },
        ])
      );
      const api = makeHostApi();
      render(<ActivitiesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services, api }) });
      await screen.findByRole('table', { name: 'Activities' });

      await userEvent.click(screen.getByRole('tab', { name: 'Completed (1)' }));

      const table = await screen.findByRole('table', { name: 'Activities' });
      expect(within(table).queryByText('Replace seal')).not.toBeInTheDocument();
      expect(within(table).getByText('Inspect')).toBeInTheDocument();
      expect(vi.mocked(api.syncInternalState)).toHaveBeenLastCalledWith(
        expect.stringContaining('"activityFilter":"completed"')
      );
    });

    it('groups activities on the same work order behind an expandable row', async () => {
      services.activities.listForAsset.mockResolvedValue(
        listing([
          {
            ref: ref('order'),
            name: 'Annual inspection',
            description: 'FAO-154444 - HIGH',
            startTime: '2026-10-02T00:00:00Z',
          },
          {
            ref: ref('operation'),
            name: 'Function test',
            description: 'FAO-154444 - HIGH',
            startTime: '2026-10-01T00:00:00Z',
          },
        ])
      );
      render(<ActivitiesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });
      const table = await screen.findByRole('table', { name: 'Activities' });
      expect(within(table).queryByText('Function test')).not.toBeInTheDocument();

      await userEvent.click(within(table).getByRole('button', { name: 'Expand row' }));

      expect(await within(table).findByText('Function test')).toBeInTheDocument();
    });

    it('says when only the newest activities were loaded', async () => {
      services.activities.listForAsset.mockResolvedValue(listing([{ ref: ref('a'), name: 'A' }], true));
      services.activities.countForAsset.mockResolvedValue(1500);

      render(<ActivitiesPanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

      expect(
        await screen.findByText(`Showing the newest 1 of ${(1500).toLocaleString()} activities linked in CDF.`)
      ).toBeInTheDocument();
    });
  });
});
