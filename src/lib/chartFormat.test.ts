import { describe, expect, it } from 'vitest';

import { formatTimeTick, formatTooltipLabel, formatValueTick, tooltipValueFormatter } from './chartFormat';

describe('chart formatters', () => {
  it('formats time ticks and rejects invalid times', () => {
    expect(formatTimeTick(Date.UTC(2026, 10, 27, 12))).not.toBe('—');
    expect(formatTimeTick(Number.NaN)).toBe('—');
  });

  it('formats value ticks to two decimals', () => {
    expect(formatValueTick(1.23456)).toBe((1.23).toLocaleString());
  });

  it('uses the hovered point timestamp as the tooltip label', () => {
    expect(formatTooltipLabel([{ payload: { timestamp: Date.UTC(2026, 0, 1) } }])).toMatch(/2026/);
    expect(formatTooltipLabel([{ payload: { timestamp: 'x' } }])).toBe('');
    expect(formatTooltipLabel([])).toBe('');
  });

  it('formats tooltip values with the unit, accepting numeric strings', () => {
    const format = tooltipValueFormatter('bar');
    expect(format(2)).toBe('2 bar');
    expect(format('3')).toBe('3 bar');
  });
});
