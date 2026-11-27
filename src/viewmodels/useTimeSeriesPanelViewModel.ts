import { useQuery } from '@tanstack/react-query';

import { refKey, uniqueRefs } from '@/domain/instance';
import type { InstanceRef } from '@/domain/instance';
import type { LatestValue, TimeSeriesInfo, TrendPoint } from '@/domain/models';
import type { TimeRange } from '@/domain/timeRange';
import { summarizeTrend } from '@/domain/trend';
import type { TrendSummary } from '@/domain/trend';
import { errorMessage } from '@/lib/format';
import { useServices } from '@/services/ServicesContext';
import { useAssetViewState } from '@/state/viewStateContext';

import { toPanelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { useViewModelSettings } from './settings';

export type SeriesRow = { series: TimeSeriesInfo; unit?: string; latest?: LatestValue };

export type SeriesChart = {
  series: TimeSeriesInfo;
  unit?: string;
  points: TrendPoint[];
  summary: TrendSummary;
  /** Set when the series has no data in the range ending now; the chart ends at its latest point instead. */
  endsAt?: number;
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

/** Sensor trends panel (FR-005 to FR-008). */
export function useTimeSeriesPanelViewModel(asset: InstanceRef): TimeSeriesPanelViewModel {
  const { timeSeries, labels } = useServices();
  const { maxCharts } = useViewModelSettings();
  const { state, setRange } = useAssetViewState();
  const assetKey = refKey(asset);

  const list = useQuery({ queryKey: ['time-series', assetKey], queryFn: () => timeSeries.listForAsset(asset) });
  const series = list.data?.items ?? [];
  const seriesRefs = series.map((item) => item.ref);

  const latest = useQuery({
    queryKey: ['time-series-latest', ...seriesRefs.map(refKey)],
    enabled: seriesRefs.length > 0,
    queryFn: () => timeSeries.getLatest(seriesRefs),
  });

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

  const unitOf = (item: TimeSeriesInfo) => (item.unit ? units.data?.get(refKey(item.unit)) : undefined) ?? item.sourceUnit;
  const trendByKey = new Map((trends.data ?? []).map((trend) => [refKey(trend.ref), trend]));

  let chartStatus: ChartStatus = 'ready';
  if (chartedRefs.length === 0) chartStatus = 'idle';
  else if (trends.isError) chartStatus = 'error';
  else if (trends.isPending) chartStatus = 'loading';

  return {
    status: toPanelStatus([list], series.length === 0),
    rows: series.map((item) => ({ series: item, unit: unitOf(item), latest: latest.data?.get(refKey(item.ref)) })),
    charts: charted.map((item) => {
      const trend = trendByKey.get(refKey(item.ref));
      const points = trend?.points ?? [];
      return {
        series: item,
        unit: unitOf(item),
        points,
        summary: summarizeTrend(points),
        endsAt: trend?.endsAtLatestData ? trend.windowEnd : undefined,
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
