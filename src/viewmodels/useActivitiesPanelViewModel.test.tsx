import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper, stateWithAsset } from '@/__mocks__/providers';
import { listing, makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { ActivityInfo } from '@/domain/models';

import { groupByWorkOrder, RECENT_ACTIVITY_COUNT, useActivitiesPanelViewModel } from './useActivitiesPanelViewModel';
import type { ActivityRow } from './useActivitiesPanelViewModel';

describe(useActivitiesPanelViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while activities are fetched', () => {
    services.activities.listForAsset.mockReturnValue(pending());

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    expect(result.current.status).toBe('loading');
  });

  it('labels completed, planned and undated activities and sorts newest first', async () => {
    // Arrange: TEST_NOW is 2026-11-27.
    services.activities.listForAsset.mockResolvedValue(
      listing([
        activity('done', { startTime: '2026-01-01T00:00:00Z', endTime: '2026-01-02T00:00:00Z' }),
        activity('historic', { startTime: '2020-05-01T00:00:00Z' }),
        activity('upcoming', { scheduledStartTime: '2027-03-01T00:00:00Z' }),
        activity('undated'),
      ])
    );
    services.activities.countForAsset.mockResolvedValue(4);

    // Act
    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    // Assert
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(services.activities.listForAsset).toHaveBeenCalledWith(ref('pump'), 100);
    expect(result.current.rows.map((row) => [row.name, row.status])).toEqual([
      ['upcoming', 'planned'],
      ['done', 'completed'],
      ['historic', 'no-end-date'],
      ['undated', 'no-end-date'],
    ]);
    expect(result.current.rows[1].durationMs).toBe(24 * 60 * 60 * 1000);
    expect(result.current.statusCounts).toEqual({ all: 4, completed: 1, planned: 1, 'no-end-date': 2 });
    await waitFor(() => expect(result.current.totalCount).toBe(4));
  });

  it('keeps only the newest few rows for the overview card', async () => {
    const many = Array.from({ length: RECENT_ACTIVITY_COUNT + 3 }, (_, index) =>
      activity(`a${index}`, { startTime: new Date(Date.UTC(2026, 0, 1) - index * 86_400_000).toISOString() })
    );
    services.activities.listForAsset.mockResolvedValue(listing(many, true));

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.recent.map((row) => row.name)).toEqual(['a0', 'a1', 'a2', 'a3', 'a4']);
    expect(result.current.rows).toHaveLength(many.length);
    expect(result.current.isTruncated).toBe(true);
  });

  it('turns shouted names into readable titles and reads the work order', async () => {
    services.activities.listForAsset.mockResolvedValue(
      listing([activity('a', { name: 'REPLACEMENT OF SENSOR', description: 'FAO-154444 - HIGH' })])
    );

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.rows[0]).toMatchObject({ title: 'Replacement OF sensor', workOrder: 'FAO-154444' });
  });

  it('filters by status through the host-synced view state', async () => {
    services.activities.listForAsset.mockResolvedValue(
      listing([activity('done', { startTime: '2026-01-01', endTime: '2026-01-02' }), activity('undated')])
    );

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services, initialState: stateWithAsset('pump', { activityFilter: 'completed' }) }),
    });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.filter).toBe('completed');
    expect(result.current.rows.map((row) => row.name)).toEqual(['done']);
    // The overview card always shows the newest activities, whatever the filter.
    expect(result.current.recent).toHaveLength(2);

    act(() => result.current.setFilter('all'));

    expect(result.current.rows).toHaveLength(2);
  });

  it('is empty when there are no activities', async () => {
    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports an error and retries', async () => {
    services.activities.listForAsset.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce(listing([]));

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), {
      wrapper: createWrapper({ services }),
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });
});

describe(groupByWorkOrder.name, () => {
  it('nests activities on the same work order under the first one', () => {
    const grouped = groupByWorkOrder([row('a', 'FAO-1'), row('b', 'FAO-2'), row('c', 'FAO-1'), row('d')]);

    expect(grouped.map((item) => [item.id, item.related.map((related) => related.id)])).toEqual([
      ['a', ['c']],
      ['b', []],
      ['d', []],
    ]);
  });
});

function activity(externalId: string, overrides: Partial<ActivityInfo> = {}): ActivityInfo {
  return { ref: ref(externalId), name: externalId, ...overrides };
}

function row(id: string, workOrder?: string): ActivityRow {
  return { ref: ref(id), id, name: id, title: id, status: 'completed', workOrder, related: [] };
}
