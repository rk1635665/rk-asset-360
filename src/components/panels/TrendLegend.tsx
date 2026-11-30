import { formatDate } from '@/lib/format';
import type { TrendMarker } from '@/viewmodels/useTimeSeriesPanelViewModel';

/** What each line and dot on a trend means, and the maintenance shown on it. */
export function TrendLegend({ markers, compact }: { markers: TrendMarker[]; compact: boolean }) {
  return (
    <>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Chart legend">
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-4 rounded-full bg-chart-1-450" />
          Average
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-4 rounded-sm bg-chart-1-100" />
          Min – max
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0 w-4 border-t-2 border-dotted border-chart-neutral-450" />
          Period average
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-chart-critical-450" />
          Highest
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-chart-info-450" />
          Lowest
        </li>
        {markers.length > 0 ? (
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-0 border-l-2 border-dashed border-chart-5-450" />
            Maintenance ({markers.length})
          </li>
        ) : null}
      </ul>
      {markers.length > 0 ? (
        <ul aria-label="Maintenance in this period" className="space-y-0.5 text-xs text-muted-foreground">
          {markers.slice(0, compact ? 3 : markers.length).map((marker) => (
            <li key={marker.id} className="truncate">
              <span className="font-medium text-base-foreground">{formatDate(marker.timestamp)}</span> · {marker.label}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
