const EMPTY_VALUE = '—';

const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const shortDateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit' });
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

/** Formats an ISO timestamp or epoch milliseconds; returns an em dash when missing or invalid. */
export function formatDateTime(value: string | number | undefined): string {
  if (value === undefined) return EMPTY_VALUE;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? EMPTY_VALUE : dateTimeFormat.format(date);
}

/** Compact date for chart axis ticks; em dash for invalid input. */
export function formatShortDate(value: number): string {
  return Number.isFinite(value) ? shortDateFormat.format(value) : EMPTY_VALUE;
}

/**
 * "start – end". A missing end reads "no end date" rather than "ongoing":
 * CDF can't tell whether the work is still open.
 */
export function formatDateRange({ start, end }: { start?: string; end?: string }): string {
  if (!start && !end) return EMPTY_VALUE;
  return `${formatDateTime(start)} – ${end ? formatDateTime(end) : 'no end date'}`;
}

/** Formats a datapoint value with an optional unit. */
export function formatValue(value: number | string | undefined, unit?: string): string {
  if (value === undefined) return EMPTY_VALUE;
  const text = typeof value === 'number' ? numberFormat.format(value) : value;
  return unit ? `${text} ${unit}` : text;
}

/** Turns an unknown thrown value into a short user-facing message. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong.';
}
