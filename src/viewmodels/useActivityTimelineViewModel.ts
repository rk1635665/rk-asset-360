import { activitiesPerYearByStatus } from '@/domain/activity';
import type { StatusTimelineBucket } from '@/domain/activity';
import type { InstanceRef } from '@/domain/instance';
import { errorMessage } from '@/lib/format';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { useActivitiesQuery } from './queries';
import { useViewModelSettings } from './settings';

export type TimelineStats = {
  total: number;
  firstYear?: number;
  busiestYear?: number;
  busiestCount: number;
  /** Mean activities per year over the years shown. */
  perYear: number;
  /** Share of dated activities that are completed, in percent. */
  completedPercent?: number;
};

export type ActivityTimelineViewModel = {
  status: PanelStatus;
  buckets: StatusTimelineBucket[];
  stats: TimelineStats;
  /** Text summary every chart needs (Aura accessibility rule). */
  summary: string;
  /** True when only the newest activities were counted. */
  isTruncated: boolean;
  errorMessage?: string;
  retry: () => void;
};

export function timelineStats(buckets: StatusTimelineBucket[]): TimelineStats {
  const total = buckets.reduce((sum, bucket) => sum + bucket.total, 0);
  const busiest = buckets.reduce<StatusTimelineBucket | undefined>(
    (best, bucket) => (best === undefined || bucket.total > best.total ? bucket : best),
    undefined
  );
  const completed = buckets.reduce((sum, bucket) => sum + bucket.completed, 0);
  return {
    total,
    firstYear: buckets.find((bucket) => bucket.total > 0)?.year,
    busiestYear: busiest?.year,
    busiestCount: busiest?.total ?? 0,
    perYear: buckets.length > 0 ? total / buckets.length : 0,
    completedPercent: total > 0 ? (completed / total) * 100 : undefined,
  };
}

export function summarizeTimeline(stats: TimelineStats): string {
  if (stats.total === 0 || stats.firstYear === undefined) return 'No dated activities.';
  return `${stats.total} ${stats.total === 1 ? 'activity' : 'activities'} since ${stats.firstYear}. Busiest year: ${stats.busiestYear} (${stats.busiestCount}).`;
}

/** Maintenance activities per year, by status (FR-022). */
export function useActivityTimelineViewModel(asset: InstanceRef): ActivityTimelineViewModel {
  const { now } = useViewModelSettings();
  // Yearly counts summarise every activity, so the timeline always needs the full list.
  const query = useActivitiesQuery(asset, 'full');
  const buckets = activitiesPerYearByStatus(query.data?.items ?? [], now());
  const stats = timelineStats(buckets);

  return {
    status: toPanelStatus([query], buckets.length === 0),
    buckets,
    stats,
    summary: summarizeTimeline(stats),
    isTruncated: query.data?.isTruncated ?? false,
    errorMessage: query.isError ? errorMessage(query.error) : undefined,
    retry: () => void query.refetch(),
  };
}
