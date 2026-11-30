import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { ActivityInfo } from '@/domain/models';

import { summarizeTimeline, timelineStats, useActivityTimelineViewModel } from './useActivityTimelineViewModel';

const PUMP = ref('pump');

describe(useActivityTimelineViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while start times are read', () => {
    services.activities.listForAsset.mockReturnValue(pending());

    const { result } = renderHook(() => useActivityTimelineViewModel(PUMP), { wrapper: createWrapper({ services }) });

    expect(result.current.status).toBe('loading');
  });

  it('buckets activities per year up to the current year', async () => {
    // TEST_NOW is in 2026.
    services.activities.listForAsset.mockResolvedValue(
      listing([Date.UTC(2024, 1, 1), Date.UTC(2024, 6, 1), Date.UTC(2025, 3, 1)].map(started), true)
    );

    const { result } = renderHook(() => useActivityTimelineViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    // Started in the past without an end time, so they count as "no end date".
    expect(result.current.buckets).toEqual([
      { year: 2024, total: 2, completed: 0, planned: 0, 'no-end-date': 2 },
      { year: 2025, total: 1, completed: 0, planned: 0, 'no-end-date': 1 },
      { year: 2026, total: 0, completed: 0, planned: 0, 'no-end-date': 0 },
    ]);
    expect(result.current.stats).toEqual({
      total: 3,
      firstYear: 2024,
      busiestYear: 2024,
      busiestCount: 2,
      perYear: 1,
      completedPercent: 0,
    });
    expect(result.current.summary).toBe('3 activities since 2024. Busiest year: 2024 (2).');
    expect(result.current.isTruncated).toBe(true);
  });

  it('counts every activity, not just the first page, when the first page was cut off', async () => {
    services.activities.listForAsset.mockImplementation((_asset, limit) =>
      Promise.resolve(
        limit === 100
          ? listing([Date.UTC(2026, 0, 1)].map(started), true)
          : listing([Date.UTC(2026, 0, 1), Date.UTC(2025, 0, 1), Date.UTC(2024, 0, 1)].map(started))
      )
    );

    const { result } = renderHook(() => useActivityTimelineViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.stats.total).toBe(3));
    expect(services.activities.listForAsset).toHaveBeenLastCalledWith(PUMP, 1000);
    expect(result.current.isTruncated).toBe(false);
  });

  it('is empty without dated activities', async () => {
    const { result } = renderHook(() => useActivityTimelineViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports errors and retries', async () => {
    services.activities.listForAsset
      .mockRejectedValueOnce(new Error('Forbidden'))
      .mockResolvedValueOnce(listing([Date.UTC(2026, 0, 1)].map(started)));

    const { result } = renderHook(() => useActivityTimelineViewModel(PUMP), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('ready'));
  });
});

describe(summarizeTimeline.name, () => {
  it('uses the singular for one activity and handles no buckets', () => {
    const one = timelineStats([{ year: 2026, total: 1, completed: 1, planned: 0, 'no-end-date': 0 }]);
    expect(summarizeTimeline(one)).toBe('1 activity since 2026. Busiest year: 2026 (1).');
    expect(one.completedPercent).toBe(100);
    expect(summarizeTimeline(timelineStats([]))).toBe('No dated activities.');
  });
});

function started(time: number, index: number): ActivityInfo {
  return { ref: ref(`activity-${index}`), name: `Activity ${index}`, startTime: new Date(time).toISOString() };
}
