import { formatDateTime, formatShortDate, formatValue } from './format';

/** Formatters handed to recharts; kept here so they're testable without a rendered chart. */

export function formatTimeTick(value: number): string {
  return formatShortDate(value);
}

export function formatValueTick(value: number): string {
  return formatValue(value);
}

/** Tooltip title: the hovered point's timestamp. */
export function formatTooltipLabel(payload: { payload?: Record<string, unknown> }[]): string {
  const timestamp = payload[0]?.payload?.timestamp;
  return typeof timestamp === 'number' ? formatDateTime(timestamp) : '';
}

export function tooltipValueFormatter(unit?: string): (value: string | number) => string {
  return (value) => formatValue(typeof value === 'number' ? value : Number(value), unit);
}
