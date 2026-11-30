const EMPTY_VALUE = '—';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const dayTickFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const hourTickFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const relativeFormat = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

function toDate(value: string | number | undefined): Date | undefined {
  if (value === undefined) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Formats an ISO timestamp or epoch milliseconds; returns an em dash when missing or invalid. */
export function formatDateTime(value: string | number | undefined): string {
  const date = toDate(value);
  return date ? dateTimeFormat.format(date) : EMPTY_VALUE;
}

/** Date without the time of day, for records where only the day matters (activities). */
export function formatDate(value: string | number | undefined): string {
  const date = toDate(value);
  return date ? dateFormat.format(date) : EMPTY_VALUE;
}

/**
 * Chart axis tick. Short windows show the time of day; longer ones show the
 * date, so ticks never repeat the same label.
 */
export function formatAxisTime(value: number, windowMs: number): string {
  if (!Number.isFinite(value)) return EMPTY_VALUE;
  return windowMs <= 2 * DAY_MS ? hourTickFormat.format(value) : dayTickFormat.format(value);
}

/** "today", "3 days ago", "in 2 months"… relative to `now`. */
export function formatRelativeTime(value: number, now: number): string {
  if (!Number.isFinite(value)) return EMPTY_VALUE;
  const diff = value - now;
  const days = diff / DAY_MS;
  const absDays = Math.abs(days);
  if (absDays < 1) {
    const hours = Math.round(diff / HOUR_MS);
    return hours === 0 ? 'just now' : relativeFormat.format(hours, 'hour');
  }
  if (absDays < 45) return relativeFormat.format(Math.round(days), 'day');
  if (absDays < 365) return relativeFormat.format(Math.round(days / 30), 'month');
  return relativeFormat.format(Math.round(days / 365), 'year');
}

/** Compact duration: "45 min", "6 h", "3 d". */
export function formatDuration(ms: number | undefined): string {
  if (ms === undefined || !Number.isFinite(ms) || ms < 0) return EMPTY_VALUE;
  if (ms < HOUR_MS) return `${Math.max(1, Math.round(ms / 60_000))} min`;
  if (ms < DAY_MS) return `${Math.round(ms / HOUR_MS)} h`;
  return `${numberFormat.format(Math.round((ms / DAY_MS) * 10) / 10)} d`;
}

/**
 * "start – end". A missing end reads "no end date" rather than "ongoing":
 * CDF can't tell whether the work is still open.
 */
export function formatDateRange({ start, end }: { start?: string; end?: string }): string {
  if (!start && !end) return EMPTY_VALUE;
  return `${formatDate(start)} – ${end ? formatDate(end) : 'no end date'}`;
}

/** Formats a datapoint value with an optional unit. */
export function formatValue(value: number | string | undefined, unit?: string): string {
  if (value === undefined) return EMPTY_VALUE;
  const text = typeof value === 'number' ? numberFormat.format(value) : value;
  return unit ? `${text} ${unit}` : text;
}

/** Whole-number count with "+" when the read hit the server limit. */
export function formatCount(count: number, isTruncated: boolean = false): string {
  return `${numberFormat.format(count)}${isTruncated ? '+' : ''}`;
}

/** Turns an unknown thrown value into a short user-facing message. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong.';
}
