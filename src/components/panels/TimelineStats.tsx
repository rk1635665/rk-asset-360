import { formatValue } from '@/lib/format';
import type { TimelineStats as TimelineStatsData } from '@/viewmodels/useActivityTimelineViewModel';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

/** Headline numbers above the maintenance timeline chart. */
export function TimelineStats({ stats }: { stats: TimelineStatsData }) {
  const busiest = stats.busiestYear === undefined ? '—' : `${stats.busiestYear} (${stats.busiestCount})`;
  const completed = stats.completedPercent === undefined ? '—' : `${Math.round(stats.completedPercent)} %`;
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <Stat label="Dated activities" value={String(stats.total)} />
      <Stat label="Busiest year" value={busiest} />
      <Stat label="Average per year" value={formatValue(stats.perYear)} />
      <Stat label="Completed" value={completed} />
    </dl>
  );
}
