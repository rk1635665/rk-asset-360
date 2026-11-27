import type { TrendPoint } from './models';

export type TrendSummary = {
  /** Most recent average in the range. */
  latest?: number;
  min?: number;
  max?: number;
};

/** Key figures for the text summary every chart must have (Aura accessibility rule). */
export function summarizeTrend(points: TrendPoint[]): TrendSummary {
  let min: number | undefined;
  let max: number | undefined;
  let latest: number | undefined;
  let latestTimestamp = Number.NEGATIVE_INFINITY;

  for (const point of points) {
    const low = point.min ?? point.average;
    const high = point.max ?? point.average;
    if (low !== undefined) min = min === undefined ? low : Math.min(min, low);
    if (high !== undefined) max = max === undefined ? high : Math.max(max, high);
    if (point.average !== undefined && point.timestamp >= latestTimestamp) {
      latest = point.average;
      latestTimestamp = point.timestamp;
    }
  }

  return { latest, min, max };
}
