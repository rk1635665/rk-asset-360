import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { ref } from '@/__mocks__/instances';
import { createWrapper } from '@/__mocks__/providers';
import { makeFakeServices, pending } from '@/__mocks__/services';
import type { FakeServices } from '@/__mocks__/services';
import type { ActivityInfo } from '@/domain/models';

import { useActivitiesPanelViewModel } from './useActivitiesPanelViewModel';

function activity(externalId: string, overrides: Partial<ActivityInfo> = {}): ActivityInfo {
  return { ref: ref(externalId), name: externalId, ...overrides };
}

describe(useActivitiesPanelViewModel.name, () => {
  let services: FakeServices;

  beforeEach(() => {
    services = makeFakeServices();
  });

  it('is loading while the first page is fetched', () => {
    services.activities.listForAsset.mockReturnValue(pending());

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    expect(result.current.status).toBe('loading');
  });

  it('labels completed, planned and undated activities and sorts newest first', async () => {
    // Arrange: TEST_NOW is 2026-11-27.
    services.activities.listForAsset.mockResolvedValue({
      items: [
        activity('done', { startTime: '2026-01-01T00:00:00Z', endTime: '2026-01-02T00:00:00Z' }),
        activity('historic', { startTime: '2020-05-01T00:00:00Z' }),
        activity('upcoming', { scheduledStartTime: '2027-03-01T00:00:00Z' }),
        activity('undated'),
      ],
    });

    // Act
    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    // Assert
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(services.activities.listForAsset).toHaveBeenCalledWith(ref('pump'), { cursor: undefined });
    expect(result.current.items.map((item) => [item.name, item.status])).toEqual([
      ['upcoming', 'planned'],
      ['done', 'completed'],
      ['historic', 'no-end-date'],
      ['undated', 'no-end-date'],
    ]);
    expect(result.current.hasMore).toBe(false);
  });

  it('loads the next page with the cursor', async () => {
    services.activities.listForAsset
      .mockResolvedValueOnce({ items: [activity('a', { startTime: '2026-02-01T00:00:00Z' })], nextCursor: 'c2' })
      .mockResolvedValueOnce({ items: [activity('b', { startTime: '2026-01-01T00:00:00Z' })] });

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });
    await waitFor(() => expect(result.current.hasMore).toBe(true));

    act(() => result.current.loadMore());

    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(services.activities.listForAsset).toHaveBeenLastCalledWith(ref('pump'), { cursor: 'c2' });
    expect(result.current.hasMore).toBe(false);
  });

  it('keeps loaded pages when loading more fails', async () => {
    services.activities.listForAsset
      .mockResolvedValueOnce({ items: [activity('a')], nextCursor: 'c2' })
      .mockRejectedValueOnce(new Error('Timeout'));

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });
    await waitFor(() => expect(result.current.hasMore).toBe(true));

    act(() => result.current.loadMore());

    await waitFor(() => expect(result.current.loadMoreErrorMessage).toBe('Timeout'));
    expect(result.current.status).toBe('ready');
    expect(result.current.items).toHaveLength(1);
  });

  it('is empty when there are no activities', async () => {
    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });

  it('reports a first-page error and retries', async () => {
    services.activities.listForAsset.mockRejectedValueOnce(new Error('Forbidden')).mockResolvedValueOnce({ items: [] });

    const { result } = renderHook(() => useActivitiesPanelViewModel(ref('pump')), { wrapper: createWrapper({ services }) });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.errorMessage).toBe('Forbidden');

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe('empty'));
  });
});
