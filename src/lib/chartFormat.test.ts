import { describe, expect, it } from 'vitest';

import { formatTooltipLabel, formatValueTick, timeTickFormatter, tooltipValueFormatter } from './chartFormat';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('chart formatters', () => {
  it('shows the time of day for short windows and the date for longer ones', () => {
    const time = Date.UTC(2026, 10, 27, 12);
    expect(timeTickFormatter(DAY_MS)(time)).not.toMatch(/Nov/);
    expect(timeTickFormatter(7 * DAY_MS)(time)).toMatch(/27/);
    expect(timeTickFormatter(DAY_MS)(Number.NaN)).toBe('—');
  });

  it('formats value ticks to two decimals', () => {
    expect(formatValueTick(1.23456)).toBe((1.23).toLocaleString());
  });

  it('uses the hovered point timestamp as the tooltip label', () => {
    expect(formatTooltipLabel([{ payload: { timestamp: Date.UTC(2026, 0, 1) } }])).toMatch(/2026/);
    expect(formatTooltipLabel([{ payload: { timestamp: 'x' } }])).toBe('');
    expect(formatTooltipLabel([])).toBe('');
  });

  it('formats tooltip values with the unit, accepting numeric strings and min–max pairs', () => {
    const format = tooltipValueFormatter('bar');
    expect(format(2)).toBe('2 bar');
    expect(format('3')).toBe('3 bar');
    expect(format([1, 4])).toBe('1 bar – 4 bar');
  });
});
