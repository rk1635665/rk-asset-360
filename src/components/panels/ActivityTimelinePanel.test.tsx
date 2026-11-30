import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { stubElementSizeForVirtualLists } from '@/__mocks__/layout';
import { createWrapper } from '@/__mocks__/providers';
import { listing, makeFakeServices } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { ActivityInfo } from '@/domain/models';

import { ActivityTimelinePanel } from './ActivityTimelinePanel';

const PUMP = ref('pump');

describe(ActivityTimelinePanel.name, () => {
  stubElementSizeForVirtualLists();
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('labels the chart with its text summary and notes when only recent activities were counted', async () => {
    services.activities.listForAsset.mockResolvedValue(
      listing([Date.UTC(2025, 0, 1), Date.UTC(2025, 5, 1)].map(started), true)
    );

    render(<ActivityTimelinePanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(
      await screen.findByLabelText('Maintenance timeline. 2 activities since 2025. Busiest year: 2025 (2).')
    ).toBeInTheDocument();
    expect(screen.getByText(/Based on the newest 1,000 activities\./)).toBeInTheDocument();
  });

  it('explains when no activity has a date', async () => {
    render(<ActivityTimelinePanel asset={PUMP} />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByText('No dated activities.')).toBeInTheDocument();
  });

  it('shows key figures, a larger chart and a table per year in the detail view', async () => {
    services.activities.listForAsset.mockResolvedValue(
      listing([
        { ref: ref('a'), name: 'A', startTime: '2025-02-01T00:00:00Z', endTime: '2025-02-02T00:00:00Z' },
        { ref: ref('b'), name: 'B', startTime: '2025-06-01T00:00:00Z' },
      ])
    );

    render(<ActivityTimelinePanel asset={PUMP} variant="bare" />, { wrapper: createWrapper({ services }) });

    expect(await screen.findByRole('table', { name: 'Activities per year' })).toBeInTheDocument();
    expect(screen.getByText('50 %')).toBeInTheDocument();
    expect(screen.getByText('2025 (2)')).toBeInTheDocument();
  });
});

function started(time: number, index: number): ActivityInfo {
  return { ref: ref(`activity-${index}`), name: `Activity ${index}`, startTime: new Date(time).toISOString() };
}
