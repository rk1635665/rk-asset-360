import {
  activityDuration,
  activityEnd,
  activityStart,
  activityStatus,
  toReadableCase,
  workOrderOf,
} from '@/domain/activity';
import type { ActivityStatus } from '@/domain/activity';
import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { ActivityInfo } from '@/domain/models';
import { errorMessage } from '@/lib/format';
import type { ActivityFilter } from '@/state/viewState';
import { useAssetViewState } from '@/state/viewStateContext';

import type { PanelStatus } from './panelStatus';
import { toPanelStatus } from './panelStatus';
import { useActivitiesQuery, useActivityCountQuery } from './queries';
import type { ReadDepth } from './queries';
import { useViewModelSettings } from './settings';

export type { ActivityStatus } from '@/domain/activity';
export { activityStatus } from '@/domain/activity';

export type ActivityRow = ActivityInfo & {
  id: string;
  status: ActivityStatus;
  /** Name in readable case; the original stays in `name`. */
  title: string;
  workOrder?: string;
  start?: number;
  end?: number;
  durationMs?: number;
  /** Other activities on the same work order, shown nested under this one. */
  related: ActivityRow[];
};

export type ActivitiesPanelViewModel = {
  status: PanelStatus;
  /** Top-level rows after filtering; activities sharing a work order are nested in `related`. */
  rows: ActivityRow[];
  /** The newest few rows for the overview card, unfiltered. */
  recent: ActivityRow[];
  /** Activities per status, for the filter labels. */
  statusCounts: Record<ActivityFilter, number>;
  filter: ActivityFilter;
  setFilter: (filter: ActivityFilter) => void;
  /** Exact number linked in CDF, when the count has loaded. */
  totalCount?: number;
  loadedCount: number;
  /** True when more activities exist than the one read returned. */
  isTruncated: boolean;
  errorMessage?: string;
  retry: () => void;
};

/** Rows shown on the overview card. */
export const RECENT_ACTIVITY_COUNT = 5;

function toRow(activity: ActivityInfo, now: number): ActivityRow {
  return {
    ...activity,
    id: refKey(activity.ref),
    status: activityStatus(activity, now),
    title: toReadableCase(activity.name),
    workOrder: workOrderOf(activity),
    start: activityStart(activity),
    end: activityEnd(activity),
    durationMs: activityDuration(activity),
    related: [],
  };
}

/**
 * Source systems often store an order and its operations as separate
 * activities with the same dates. Keep the first of each work order as the
 * row and nest the rest under it, so the table isn't full of near-duplicates.
 */
export function groupByWorkOrder(rows: ActivityRow[]): ActivityRow[] {
  const groups = new Map<string, ActivityRow>();
  const result: ActivityRow[] = [];
  for (const row of rows) {
    const key = row.workOrder;
    const lead = key ? groups.get(key) : undefined;
    if (lead) {
      lead.related.push(row);
      continue;
    }
    const copy = { ...row, related: [] };
    if (key) groups.set(key, copy);
    result.push(copy);
  }
  return result;
}

/** Maintenance history (FR-009 to FR-011a, FR-020): every loaded activity, newest first. */
export function useActivitiesPanelViewModel(
  asset: InstanceRef,
  depth: ReadDepth = 'overview'
): ActivitiesPanelViewModel {
  const { now } = useViewModelSettings();
  const { state, setActivityFilter } = useAssetViewState();

  const query = useActivitiesQuery(asset, depth);
  const count = useActivityCountQuery(asset);

  const currentTime = now();
  const all = (query.data?.items ?? [])
    .map((activity) => toRow(activity, currentTime))
    .sort((a, b) => (b.start ?? Number.NEGATIVE_INFINITY) - (a.start ?? Number.NEGATIVE_INFINITY));

  const statusCounts: Record<ActivityFilter, number> = { all: all.length, completed: 0, planned: 0, 'no-end-date': 0 };
  for (const row of all) statusCounts[row.status] += 1;

  const filtered = state.activityFilter === 'all' ? all : all.filter((row) => row.status === state.activityFilter);

  return {
    status: toPanelStatus([query], all.length === 0),
    rows: groupByWorkOrder(filtered),
    recent: groupByWorkOrder(all).slice(0, RECENT_ACTIVITY_COUNT),
    statusCounts,
    filter: state.activityFilter,
    setFilter: setActivityFilter,
    totalCount: count.data,
    loadedCount: all.length,
    isTruncated: query.data?.isTruncated ?? false,
    errorMessage: query.isError ? errorMessage(query.error) : undefined,
    retry: () => void query.refetch(),
  };
}
