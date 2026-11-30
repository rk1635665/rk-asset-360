import { formatDateTime, formatValue } from '@/lib/format';
import type { SeriesChart } from '@/viewmodels/useTimeSeriesPanelViewModel';

/** Text equivalent of the chart (Aura: every chart needs a text summary). */
export function trendSummary(chart: SeriesChart): string {
  const { points, summary, unit, latest, markers } = chart;
  if (points.length === 0) return 'No data points in this period.';
  const parts = [
    latest ? `Latest reading ${formatValue(latest.value, unit)} at ${formatDateTime(latest.timestamp)}.` : undefined,
    `Range in view ${formatValue(summary.min, unit)} to ${formatValue(summary.max, unit)}.`,
    summary.average === undefined ? undefined : `Average ${formatValue(summary.average, unit)}.`,
    markers.length > 0
      ? `${markers.length} maintenance ${markers.length === 1 ? 'activity' : 'activities'} in this period.`
      : undefined,
  ];
  return parts.filter(Boolean).join(' ');
}
