import { Alert, AlertActions, AlertButton, AlertDescription } from '@cognite/aura/components/alert';
import { Badge } from '@cognite/aura/components/badge';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@cognite/aura/components/item';
import {
  SegmentedControl,
  SegmentedControlButton,
  SegmentedControlList,
} from '@cognite/aura/components/segmented-control';
import { Skeleton } from '@cognite/aura/components/skeleton';

import { refKey } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import { isTimeRange, TIME_RANGE_OPTIONS } from '@/domain/timeRange';
import { formatDateTime, formatValue } from '@/lib/format';
import { useTimeSeriesPanelViewModel } from '@/viewmodels/useTimeSeriesPanelViewModel';

import { LimitNote } from '../LimitNote';
import { Panel } from '../Panel';

import { TrendChart } from './TrendChart';

/** Sensor trends and latest values (FR-005 to FR-008). */
export function TimeSeriesPanel({ asset, className }: { asset: InstanceRef; className?: string }) {
  const vm = useTimeSeriesPanelViewModel(asset);

  const rangeControl = (
    <SegmentedControl
      value={vm.range}
      onValueChange={(value: unknown) => {
        if (isTimeRange(value)) vm.setRange(value);
      }}
    >
      <SegmentedControlList size="small" aria-label="Time range">
        {TIME_RANGE_OPTIONS.map((option) => (
          <SegmentedControlButton key={option.value} value={option.value} size="small">
            {option.label}
          </SegmentedControlButton>
        ))}
      </SegmentedControlList>
    </SegmentedControl>
  );

  return (
    <Panel
      title="Sensor trends"
      description="Time series linked to this asset"
      headerEnd={rangeControl}
      status={vm.status}
      errorMessage={vm.errorMessage}
      onRetry={vm.retry}
      emptyTitle="No time series"
      emptyDescription="No sensor data is linked to this asset in CDF."
      className={className}
    >
      <div className="space-y-6">
        {vm.chartStatus === 'loading' ? (
          <div role="status" aria-label="Loading trends" className="grid gap-4 sm:grid-cols-2">
            {vm.charts.map((chart) => (
              <Skeleton key={refKey(chart.series.ref)} className="h-48 w-full" />
            ))}
          </div>
        ) : null}
        {vm.chartStatus === 'error' ? (
          <Alert variant="error">
            <AlertDescription>Couldn&apos;t load trends: {vm.chartErrorMessage}</AlertDescription>
            <AlertActions>
              <AlertButton onClick={vm.retryCharts}>Try again</AlertButton>
            </AlertActions>
          </Alert>
        ) : null}
        {vm.chartStatus === 'ready' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {vm.charts.map((chart) => (
              <TrendChart key={refKey(chart.series.ref)} chart={chart} />
            ))}
          </div>
        ) : null}
        {vm.hiddenNumericCount > 0 ? (
          <p className="text-sm text-muted-foreground">
            Showing trends for the first {vm.charts.length} numeric series. The other {vm.hiddenNumericCount} are
            listed below with their latest value.
          </p>
        ) : null}
        {vm.isTruncated ? <LimitNote shown={vm.rows.length} noun="time series" /> : null}
        <ItemGroup aria-label="Time series">
          {vm.rows.map((row) => (
            <Item key={refKey(row.series.ref)}>
              <ItemContent>
                <ItemTitle>{row.series.name}</ItemTitle>
                <ItemDescription>
                  {row.latest ? `Updated ${formatDateTime(row.latest.timestamp)}` : 'No recent value'}
                </ItemDescription>
              </ItemContent>
              {row.series.type !== 'numeric' ? <Badge variant="secondary">{row.series.type}</Badge> : null}
              <span className="shrink-0 tabular-nums">{formatValue(row.latest?.value, row.unit)}</span>
            </Item>
          ))}
        </ItemGroup>
      </div>
    </Panel>
  );
}
