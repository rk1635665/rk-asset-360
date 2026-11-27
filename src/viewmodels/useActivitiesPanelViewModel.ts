import { useInfiniteQuery } from '@tanstack/react-query';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { ActivityInfo } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';

import type { PanelStatus } from './panelStatus';
import { useViewModelSettings } from './settings';

/**
 * - completed: has an end time
 * - planned: no end time and its start is in the future
 * - no-end-date: no end time and it started in the past (or has no dates);
 *   CDF can't tell whether that work is still open, so the UI doesn't claim it is.
 */
export type ActivityStatus = 'completed' | 'planned' | 'no-end-date';

export type ActivityRow = ActivityInfo & { status: ActivityStatus };

export type ActivitiesPanelViewModel = {
  status: PanelStatus;
  items: ActivityRow[];
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMoreErrorMessage?: string;
  errorMessage?: string;
  loadMore: () => void;
  retry: () => void;
};

function startOf(activity: ActivityInfo): number {
  const value = activity.startTime ?? activity.scheduledStartTime;
  const time = value ? Date.parse(value) : Number.NaN;
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

export function activityStatus(activity: ActivityInfo, now: number): ActivityStatus {
  if (activity.endTime) return 'completed';
  return startOf(activity) > now ? 'planned' : 'no-end-date';
}

/** Maintenance history panel (FR-009 to FR-011): pages of 25, newest first. */
export function useActivitiesPanelViewModel(asset: InstanceRef): ActivitiesPanelViewModel {
  const { activities } = useServices();
  const { now } = useViewModelSettings();

  const query = useInfiniteQuery({
    queryKey: ['activities', refKey(asset)],
    // '' means "first page"; the API takes no cursor for it.
    initialPageParam: '',
    queryFn: ({ pageParam }) => activities.listForAsset(asset, { cursor: pageParam || undefined }),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const currentTime = now();
  const items = (query.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map((activity) => ({ ...activity, status: activityStatus(activity, currentTime) }))
    .sort((a, b) => startOf(b) - startOf(a));

  // A failed "load more" keeps the loaded pages visible; only a failed first page is a panel error.
  const firstPageFailed = query.isError && !query.data;
  let status: PanelStatus = 'ready';
  if (firstPageFailed) status = 'error';
  else if (query.isPending) status = 'loading';
  else if (items.length === 0) status = 'empty';

  return {
    status,
    items,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMoreErrorMessage: query.isFetchNextPageError ? errorMessage(query.error) : undefined,
    errorMessage: firstPageFailed ? errorMessage(query.error) : undefined,
    loadMore: () => void query.fetchNextPage(),
    retry: () => void query.refetch(),
  };
}
