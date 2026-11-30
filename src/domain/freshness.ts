/** A series with no data point in the last 24 hours is flagged as stale. */
export const STALE_AFTER_MS = 24 * 60 * 60 * 1000;

export function isStale(timestamp: number | undefined, now: number): boolean {
  return timestamp === undefined || now - timestamp > STALE_AFTER_MS;
}
