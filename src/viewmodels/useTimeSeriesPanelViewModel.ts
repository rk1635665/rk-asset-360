import { useQuery } from '@tanstack/react-query';

import { activityStart, toReadableCase } from '@/domain/activity';
import { isStale } from '@/domain/freshness';
import { refKey, uniqueRefs } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { LatestValue, TimeSeriesInfo, TrendPoint } from '@/domain/models';
import { getTimeRangeOption } from '@/domain/timeRange';
import type { TimeRange } from '@/domain/timeRange';
import { summarizeTrend } from '@/domain/trend';
import type { TrendSummary } from '@/domain/trend';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';
import { useAssetViewState } from '@/state/viewStateContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { useActivitiesQuery, useLatestValuesQuery, useTimeSeriesListQuery } from './queries';
import type { ReadDepth } from './queries';
import { useViewModelSettings } from './settings';

export type SeriesRow = {
  series: TimeSeriesInfo;
  unit?: string;
  /** Raw latest data point; the one value shown as "latest" everywhere. */
  latest?: LatestValue;
  /** No data point in the last 24 hours. */
  isStale: boolean;
  /** Trend points for the inline sparkline; empty for series that aren't charted. */
  sparkline: TrendPoint[];
};

/** A maintenance activity drawn as a marker on the trend. */
export type TrendMarker = {
  /** The activity's instance key; stable and unique, unlike time + name. */
  id: string;
  timestamp: number;
  label: string;
};

export type SeriesChart = {
  series: TimeSeriesInfo;
  unit?: string;
  points: TrendPoint[];
  /** Min and max of the aggregates in the window. */
  summary: TrendSummary;
  latest?: LatestValue;
  isStale: boolean;
  /** Set when the series has no data in the range ending now; the chart ends at its latest point instead. */
  endsAt?: number;
  /** Length of the charted window, for axis labels. */
  windowMs: number;
  /** Aggregate bucket in words, e.g. "15-minute". */
  bucketLabel: string;
  markers: TrendMarker[];
};

export type ChartStatus = 'idle' | 'loading' | 'error' | 'ready';

export type TimeSeriesPanelViewModel = {
  status: PanelStatus;
  rows: SeriesRow[];
  charts: SeriesChart[];
  chartStatus: ChartStatus;
  /** Numeric series beyond the chart limit. */
  hiddenNumericCount: number;
  /** True when the series read hit the server limit and more series may exist. */
  isTruncated: boolean;
  range: TimeRange;
  setRange: (range: TimeRange) => void;
  errorMessage?: string;
  chartErrorMessage?: string;
  retry: () => void;
  retryCharts: () => void;
};

/** Sensor trends panel (FR-005 to FR-008, FR-021). */
export function useTimeSeriesPanelViewModel(
  asset: InstanceRef,
  depth: ReadDepth = 'overview'
): TimeSeriesPanelViewModel {
  const { timeSeries, labels } = useServices();
  const { maxCharts, now } = useViewModelSettings();
  const { state, setRange } = useAssetViewState();
  const rangeOption = getTimeRangeOption(state.range);

  const list = useTimeSeriesListQuery(asset, depth);
  const series = list.data?.items ?? [];
  const latest = useLatestValuesQuery(series.map((item) => item.ref));

  const numeric = series.filter((item) => item.type === 'numeric');
  const charted = numeric.slice(0, maxCharts);
  const chartedRefs = charted.map((item) => item.ref);
  // Waits for the latest values so getTrends can reuse them instead of fetching them again.
  // If that request fails, getTrends falls back to fetching them itself.
  const trends = useQuery({
    queryKey: ['time-series-trends', state.range, ...chartedRefs.map(refKey)],
    enabled: chartedRefs.length > 0 && !latest.isPending,
    queryFn: () => timeSeries.getTrends(chartedRefs, state.range, latest.data),
  });

  const unitRefs = uniqueRefs(series.flatMap((item) => (item.unit ? [item.unit] : [])));
  const units = useQuery({
    queryKey: ['unit-symbols', ...unitRefs.map(refKey)],
    enabled: unitRefs.length > 0,
    queryFn: () => labels.getUnitSymbols(unitRefs),
  });

  // Markers come from the activities already loaded for the activities table; no extra request.
  const activities = useActivitiesQuery(asset);
  const activityItems = activities.data?.items ?? [];

  const currentTime = now();
  const unitOf = (item: TimeSeriesInfo) =>
    (item.unit ? units.data?.get(refKey(item.unit)) : undefined) ?? item.sourceUnit;
  const latestOf = (item: TimeSeriesInfo) => latest.data?.get(refKey(item.ref));
  const trendByKey = new Map((trends.data ?? []).map((trend) => [refKey(trend.ref), trend]));

  const markersBetween = (start: number, end: number): TrendMarker[] =>
    activityItems.flatMap((activity) => {
      const timestamp = activityStart(activity);
      return timestamp !== undefined && timestamp >= start && timestamp <= end
        ? [{ id: refKey(activity.ref), timestamp, label: toReadableCase(activity.name) }]
        : [];
    });

  let chartStatus: ChartStatus = 'ready';
  if (chartedRefs.length === 0) chartStatus = 'idle';
  else if (trends.isError) chartStatus = 'error';
  else if (trends.isPending) chartStatus = 'loading';

  return {
    status: toPanelStatus([list], series.length === 0),
    rows: series.map((item) => ({
      series: item,
      unit: unitOf(item),
      latest: latestOf(item),
      isStale: latest.isSuccess && isStale(latestOf(item)?.timestamp, currentTime),
      sparkline: trendByKey.get(refKey(item.ref))?.points ?? [],
    })),
    charts: charted.map((item) => {
      const trend = trendByKey.get(refKey(item.ref));
      const points = trend?.points ?? [];
      const windowEnd = trend?.windowEnd ?? currentTime;
      return {
        series: item,
        unit: unitOf(item),
        points,
        summary: summarizeTrend(points),
        latest: latestOf(item),
        isStale: latest.isSuccess && isStale(latestOf(item)?.timestamp, currentTime),
        endsAt: trend?.endsAtLatestData ? trend.windowEnd : undefined,
        windowMs: rangeOption.durationMs,
        bucketLabel: rangeOption.bucketLabel,
        markers: markersBetween(windowEnd - rangeOption.durationMs, windowEnd),
      };
    }),
    chartStatus,
    hiddenNumericCount: numeric.length - charted.length,
    isTruncated: list.data?.isTruncated ?? false,
    range: state.range,
    setRange,
    errorMessage: list.isError ? errorMessage(list.error) : undefined,
    chartErrorMessage: trends.isError ? errorMessage(trends.error) : undefined,
    retry: () => void list.refetch(),
    retryCharts: () => void trends.refetch(),
  };
}
