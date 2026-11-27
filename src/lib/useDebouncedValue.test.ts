import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDebouncedValue } from './useDebouncedValue';

describe(useDebouncedValue.name, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the latest value only after it stops changing', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'p' },
    });

    rerender({ value: 'pu' });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: 'pump' });
    act(() => vi.advanceTimersByTime(200));

    expect(result.current).toBe('p');

    act(() => vi.advanceTimersByTime(100));

    expect(result.current).toBe('pump');
  });
});
