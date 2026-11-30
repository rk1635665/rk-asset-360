import { Badge } from '@cognite/aura/components/badge';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';

import { refKey } from '@/domain/instance';
import { formatRelativeTime, formatValue } from '@/lib/format';
import { useViewModelSettings } from '@/viewmodels/settings';
import type { SeriesRow } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { Sparkline } from './Sparkline';

/** Time series with freshness, a sparkline and the latest value. */
export function SeriesList({ rows, label }: { rows: SeriesRow[]; label: string }) {
  const { now } = useViewModelSettings();
  const currentTime = now();
  return (
    <ItemGroup aria-label={label}>
      {rows.map((row) => (
        <Item key={refKey(row.series.ref)}>
          <ItemContent className="min-w-0">
            <ItemTitle className="block truncate">{row.series.name}</ItemTitle>
            <ItemDescription>
              {row.latest ? `Updated ${formatRelativeTime(row.latest.timestamp, currentTime)}` : 'No recent value'}
            </ItemDescription>
          </ItemContent>
          {row.series.type !== 'numeric' ? <Badge variant="secondary">{row.series.type}</Badge> : null}
          {row.isStale && row.latest ? <Badge variant="warning">Stale</Badge> : null}
          <Sparkline points={row.sparkline} label={`${row.series.name} trend for the selected range`} />
          <span className="w-28 shrink-0 text-right font-medium tabular-nums">
            {formatValue(row.latest?.value, row.unit)}
          </span>
        </Item>
      ))}
    </ItemGroup>
  );
}
