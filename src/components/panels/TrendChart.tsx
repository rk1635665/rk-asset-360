import { ChartContainer, ChartTooltip, ChartTooltipContent, chartSeriesColor } from '@cognite/aura/chart';
import type { ChartConfig } from '@cognite/aura/chart';
import { Badge } from '@cognite/aura/components/badge';
import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ReferenceLine, XAxis, YAxis } from 'recharts';

import { formatTooltipLabel, formatValueTick, timeTickFormatter, tooltipValueFormatter } from '@/lib/chartFormat';
import { formatDate, formatDateTime, formatValue } from '@/lib/format';
import type { SeriesChart } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { TrendLegend } from './TrendLegend';
import { TrendStats } from './TrendStats';
import { trendSummary } from './trendSummary';

// Chart tokens only (Aura): the series in chart-1 with its min-max band in a light
// step of the same ramp, the period average in neutral, maintenance in chart-5, and
// the highest/lowest points in the critical/info status colours.
const RANGE_FILL = 'var(--color-chart-1-100)';
const AVERAGE_STROKE = 'var(--color-chart-neutral-450)';
const MARKER_STROKE = 'var(--color-chart-5-450)';
const MAX_FILL = 'var(--color-chart-critical-450)';
const MIN_FILL = 'var(--color-chart-info-450)';

/**
 * One sensor trend (FR-006, FR-021): latest reading, period statistics, a
 * min-max band, the period average, the highest and lowest points and
 * maintenance markers.
 */
export function TrendChart({ chart, compact = false }: { chart: SeriesChart; compact?: boolean }) {
  const { series, unit, points, summary, latest, isStale, endsAt, windowMs, markers } = chart;
  const config: ChartConfig = {
    average: { label: unit ? `Average (${unit})` : 'Average', color: chartSeriesColor(1) },
    range: { label: 'Min – max', color: RANGE_FILL },
  };
  const data = points.map((point) => ({
    timestamp: point.timestamp,
    average: point.average,
    range: point.min !== undefined && point.max !== undefined ? [point.min, point.max] : undefined,
  }));
  const summaryText = trendSummary(chart);
  const windowNote =
    endsAt !== undefined && points.length > 0
      ? `No data in the selected period. Showing the period up to the last data point, ${formatDateTime(endsAt)}.`
      : undefined;
  const chartLabel = `${series.name} trend. ${summaryText}${windowNote ? ` ${windowNote}` : ''}`;
  const curve = series.isStep ? 'stepAfter' : 'monotone';

  return (
    <figure className="space-y-3">
      <figcaption className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 truncate font-medium">{series.name}</span>
          {isStale ? (
            <Badge variant="warning">
              {latest ? `No data since ${formatDate(latest.timestamp)}` : 'No recent data'}
            </Badge>
          ) : null}
          {!isStale && latest ? <Badge variant="success">Live</Badge> : null}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-2xl font-semibold tabular-nums">{formatValue(latest?.value, unit)}</span>
          <span className="text-sm text-muted-foreground">
            {latest ? `Latest reading · ${formatDateTime(latest.timestamp)}` : 'No latest reading'}
          </span>
        </div>
        {points.length === 0 ? <span className="block text-sm text-muted-foreground">{summaryText}</span> : null}
        {windowNote ? <span className="block text-sm text-muted-foreground">{windowNote}</span> : null}
      </figcaption>
      {points.length > 0 ? (
        <>
          <TrendStats chart={chart} />
          <ChartContainer config={config} aria-label={chartLabel} className={compact ? 'h-56 w-full' : 'h-64 w-full'}>
            <ComposedChart data={data} margin={{ left: 0, right: 16, top: 16, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="timestamp"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={timeTickFormatter(windowMs)}
                minTickGap={40}
              />
              <YAxis width={52} tickFormatter={formatValueTick} domain={['auto', 'auto']} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) => formatTooltipLabel(payload)}
                    valueFormatter={tooltipValueFormatter(unit)}
                  />
                }
              />
              <Area dataKey="range" type={curve} stroke="none" fill="var(--color-range)" isAnimationActive={false} />
              {summary.average !== undefined ? (
                <ReferenceLine
                  y={summary.average}
                  stroke={AVERAGE_STROKE}
                  strokeDasharray="2 4"
                  label={{ value: `avg ${formatValue(summary.average)}`, position: 'insideTopRight', fontSize: 11 }}
                />
              ) : null}
              <Line
                dataKey="average"
                type={curve}
                stroke="var(--color-average)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              {markers.map((marker) => (
                <ReferenceLine
                  key={marker.id}
                  x={marker.timestamp}
                  stroke={MARKER_STROKE}
                  strokeDasharray="4 4"
                  ifOverflow="hidden"
                />
              ))}
              {summary.maxAt !== undefined && summary.max !== undefined ? (
                <ReferenceDot
                  x={summary.maxAt}
                  y={summary.max}
                  r={4}
                  fill={MAX_FILL}
                  stroke="none"
                  ifOverflow="extendDomain"
                />
              ) : null}
              {summary.minAt !== undefined && summary.min !== undefined ? (
                <ReferenceDot
                  x={summary.minAt}
                  y={summary.min}
                  r={4}
                  fill={MIN_FILL}
                  stroke="none"
                  ifOverflow="extendDomain"
                />
              ) : null}
            </ComposedChart>
          </ChartContainer>
          <TrendLegend markers={markers} compact={compact} />
        </>
      ) : null}
    </figure>
  );
}
