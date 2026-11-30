import { formatDateTime, formatValue } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { SeriesChart } from '@/viewmodels/useTimeSeriesPanelViewModel';

function signed(value: number | undefined, unit?: string): string {
  if (value === undefined) return '—';
  const text = formatValue(Math.abs(value), unit);
  if (value > 0) return `+${text}`;
  return value < 0 ? `−${text}` : text;
}

function Stat({
  label,
  value,
  detail,
  className,
}: {
  label: string;
  value: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('truncate font-semibold tabular-nums', className)}>{value}</dd>
      {detail ? <dd className="truncate text-xs text-muted-foreground">{detail}</dd> : null}
    </div>
  );
}

/** Period statistics shown above a trend: average, extremes with times, change, range and points. */
export function TrendStats({ chart }: { chart: SeriesChart }) {
  const { summary, unit, bucketLabel } = chart;
  const changeText =
    summary.changePercent === undefined
      ? signed(summary.change, unit)
      : `${signed(summary.change, unit)} (${summary.changePercent > 0 ? '+' : ''}${Math.round(summary.changePercent)} %)`;

  return (
    <dl
      aria-label="Statistics for the period shown"
      className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg bg-medium-background px-3 py-2 sm:grid-cols-3 lg:grid-cols-6"
    >
      <Stat label="Average" value={formatValue(summary.average, unit)} />
      <Stat label="Minimum" value={formatValue(summary.min, unit)} detail={formatDateTime(summary.minAt)} />
      <Stat label="Maximum" value={formatValue(summary.max, unit)} detail={formatDateTime(summary.maxAt)} />
      <Stat label="Change over period" value={changeText} />
      <Stat label="Range in view" value={`${formatValue(summary.min, unit)} – ${formatValue(summary.max, unit)}`} />
      <Stat label="Data points" value={String(summary.pointCount)} detail={`${bucketLabel} averages`} />
    </dl>
  );
}
