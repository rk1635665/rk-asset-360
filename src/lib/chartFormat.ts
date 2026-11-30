import { formatAxisTime, formatDateTime, formatValue } from './format';

/** Formatters handed to recharts; kept here so they're testable without a rendered chart. */

/** Tick formatter for a chart that spans `windowMs`. */
export function timeTickFormatter(windowMs: number): (value: number) => string {
  return (value) => formatAxisTime(value, windowMs);
}

export function formatValueTick(value: number): string {
  return formatValue(value);
}

/** Tooltip title: the hovered point's timestamp. */
export function formatTooltipLabel(payload: { payload?: Record<string, unknown> }[]): string {
  const timestamp = payload[0]?.payload?.timestamp;
  return typeof timestamp === 'number' ? formatDateTime(timestamp) : '';
}

export function tooltipValueFormatter(unit?: string): (value: string | number | (string | number)[]) => string {
  return (value) => {
    if (Array.isArray(value)) return value.map((item) => formatValue(Number(item), unit)).join(' – ');
    return formatValue(typeof value === 'number' ? value : Number(value), unit);
  };
}
