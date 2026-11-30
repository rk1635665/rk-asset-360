export type TimeRange = '24h' | '7d' | '30d' | '90d';

export type TimeRangeOption = {
  value: TimeRange;
  label: string;
  /** Relative start accepted by the datapoints API, e.g. '7d-ago'. */
  start: string;
  /** Aggregate granularity; keeps every range at roughly 100 points. */
  granularity: string;
  /** The granularity in words, for chart captions. */
  bucketLabel: string;
  durationMs: number;
};

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const TIME_RANGE_OPTIONS: readonly TimeRangeOption[] = [
  { value: '24h', label: '24 h', start: '24h-ago', granularity: '15m', bucketLabel: '15-minute', durationMs: DAY_MS },
  { value: '7d', label: '7 d', start: '7d-ago', granularity: '2h', bucketLabel: '2-hour', durationMs: 7 * DAY_MS },
  { value: '30d', label: '30 d', start: '30d-ago', granularity: '6h', bucketLabel: '6-hour', durationMs: 30 * DAY_MS },
  { value: '90d', label: '90 d', start: '90d-ago', granularity: '1d', bucketLabel: 'daily', durationMs: 90 * DAY_MS },
];

export const DEFAULT_TIME_RANGE: TimeRange = '7d';

export function isTimeRange(value: unknown): value is TimeRange {
  return TIME_RANGE_OPTIONS.some((option) => option.value === value);
}

export function getTimeRangeOption(range: TimeRange): TimeRangeOption {
  const option = TIME_RANGE_OPTIONS.find((candidate) => candidate.value === range);
  if (!option) throw new Error(`Unknown time range: ${range}`);
  return option;
}
