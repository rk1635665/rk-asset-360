import type { TrendPoint } from './models';

export type TrendSummary = {
  /** Most recent average in the range. */
  latest?: number;
  min?: number;
  max?: number;
  /** When the lowest and highest values occurred (epoch ms). */
  minAt?: number;
  maxAt?: number;
  /** Mean of the aggregate averages in the range. */
  average?: number;
  /** Change from the first to the last average in the range. */
  change?: number;
  /** `change` relative to the first average, in percent; undefined when the first average is 0. */
  changePercent?: number;
  /** Aggregate buckets with a value. */
  pointCount: number;
};

/** Key figures for the chart's statistics and the text summary every chart must have (Aura). */
export function summarizeTrend(points: TrendPoint[]): TrendSummary {
  let min: number | undefined;
  let max: number | undefined;
  let minAt: number | undefined;
  let maxAt: number | undefined;
  let sum = 0;
  let pointCount = 0;
  let first: TrendPoint | undefined;
  let last: TrendPoint | undefined;

  for (const point of points) {
    const low = point.min ?? point.average;
    const high = point.max ?? point.average;
    if (low !== undefined && (min === undefined || low < min)) {
      min = low;
      minAt = point.timestamp;
    }
    if (high !== undefined && (max === undefined || high > max)) {
      max = high;
      maxAt = point.timestamp;
    }
    if (point.average === undefined) continue;
    sum += point.average;
    pointCount += 1;
    if (!first || point.timestamp < first.timestamp) first = point;
    if (!last || point.timestamp >= last.timestamp) last = point;
  }

  const firstValue = first?.average;
  const lastValue = last?.average;
  const change = firstValue !== undefined && lastValue !== undefined ? lastValue - firstValue : undefined;

  return {
    latest: lastValue,
    min,
    max,
    minAt,
    maxAt,
    average: pointCount > 0 ? sum / pointCount : undefined,
    change,
    changePercent: change !== undefined && firstValue ? (change / Math.abs(firstValue)) * 100 : undefined,
    pointCount,
  };
}
