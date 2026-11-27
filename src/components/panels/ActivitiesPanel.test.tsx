import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';

import { ActivitiesPanel } from './ActivitiesPanel';

const PUMP = ref('pump');

describe(ActivitiesPanel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('labels activities by status and loads more', async () => {
    // Arrange: TEST_NOW is 2026-11-27.
    services.activities.listForAsset
      .mockResolvedValueOnce({
        items: [
          { ref: ref('wo-1'), name: 'Replace seal', sourceId: 'WO-1', startTime: '2026-11-01T08:00:00Z' },
          { ref: ref('wo-0'), name: 'Inspect', startTime: '2026-10-01T08:00:00Z', endTime: '2026-10-01T10:00:00Z' },
        ],
        nextCursor: 'c2',
      })
      .mockResolvedValueOnce({ items: [{ ref: ref('wo-9'), name: 'Overhaul', scheduledStartTime: '2027-02-01T08:00:00Z' }] });
    render(<ActivitiesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    // Act / Assert: first page
    const list = await screen.findByRole('list', { name: 'Activities' });
    expect(within(list).getByText('No end date')).toBeInTheDocument();
    expect(within(list).getByText('Completed')).toBeInTheDocument();
    expect(within(list).getByText(/^WO-1 · .* – no end date$/)).toBeInTheDocument();
    expect(within(list).queryByText('Open')).not.toBeInTheDocument();

    // Act / Assert: second page
    await userEvent.click(screen.getByRole('button', { name: 'Load more activities' }));

    expect(await screen.findByText('Overhaul')).toBeInTheDocument();
    expect(screen.getByText('Planned')).toBeInTheDocument();
    expect(screen.getByText(/^Planned /)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Load more activities' })).not.toBeInTheDocument();
  });

  it('shows an error when loading more fails', async () => {
    services.activities.listForAsset
      .mockResolvedValueOnce({ items: [{ ref: ref('wo-1'), name: 'Replace seal' }], nextCursor: 'c2' })
      .mockRejectedValueOnce(new Error('Timeout'));
    render(<ActivitiesPanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    await userEvent.click(await screen.findByRole('button', { name: 'Load more activities' }));

    expect(await screen.findByText("Couldn't load more activities: Timeout")).toBeInTheDocument();
  });
});
