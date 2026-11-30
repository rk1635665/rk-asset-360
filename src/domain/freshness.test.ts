import { describe, expect, it } from 'vitest';

import { isStale, STALE_AFTER_MS } from './freshness';

describe(isStale.name, () => {
  const now = Date.UTC(2026, 10, 27, 12);

  it('is fresh within 24 hours and stale after', () => {
    expect(isStale(now - STALE_AFTER_MS + 1, now)).toBe(false);
    expect(isStale(now - STALE_AFTER_MS - 1, now)).toBe(true);
  });

  it('treats a missing timestamp as stale', () => {
    expect(isStale(undefined, now)).toBe(true);
  });
});
