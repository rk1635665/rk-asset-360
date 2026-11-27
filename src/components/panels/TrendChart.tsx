import { ChartContainer, ChartTooltip, ChartTooltipContent, chartSeriesColor } from '@cognite/aura/chart';
import type { ChartConfig } from '@cognite/aura/chart';
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';

import { formatTimeTick, formatTooltipLabel, formatValueTick, tooltipValueFormatter } from '@/lib/chartFormat';
import { formatDateTime, formatValue } from '@/lib/format';
import type { SeriesChart } from '@/viewmodels/useTimeSeriesPanelViewModel';

/** One sensor trend with the text summary Aura requires for every chart. */
export function TrendChart({ chart }: { chart: SeriesChart }) {
  const { series, unit, points, summary, endsAt } = chart;
  const config: ChartConfig = { average: { label: unit ? `Average (${unit})` : 'Average', color: chartSeriesColor(1) } };
  const summaryText =
    points.length === 0
      ? 'No data points for this series.'
      : `Latest ${formatValue(summary.latest, unit)} · min ${formatValue(summary.min, unit)} · max ${formatValue(summary.max, unit)}`;
  const windowNote =
    endsAt !== undefined && points.length > 0
      ? `No recent data. Showing the period up to the last data point, ${formatDateTime(endsAt)}.`
      : undefined;
  const label = windowNote ? `${series.name} trend. ${summaryText} ${windowNote}` : `${series.name} trend. ${summaryText}`;

  return (
    <figure className="space-y-2">
      <figcaption>
        <span className="block truncate font-medium">{series.name}</span>
        <span className="block text-sm text-muted-foreground">{summaryText}</span>
        {windowNote ? <span className="block text-sm text-muted-foreground">{windowNote}</span> : null}
      </figcaption>
      {points.length > 0 ? (
        <ChartContainer config={config} aria-label={label} className="h-40 w-full">
          <LineChart data={points} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={formatTimeTick}
              minTickGap={32}
            />
            <YAxis width={48} tickFormatter={formatValueTick} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => formatTooltipLabel(payload)}
                  valueFormatter={tooltipValueFormatter(unit)}
                />
              }
            />
            <Line
              dataKey="average"
              type={series.isStep ? 'stepAfter' : 'monotone'}
              stroke="var(--color-average)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ChartContainer>
      ) : null}
    </figure>
  );
}
