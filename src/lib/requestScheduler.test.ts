import { describe, expect, it, vi } from 'vitest';

import { immediateScheduler, isRetryable, retryAfterMs, ThrottledRequestScheduler } from './requestScheduler';

describe(ThrottledRequestScheduler.name, () => {
  it('returns the result of a successful request', async () => {
    const scheduler = makeScheduler();

    await expect(scheduler.run(() => Promise.resolve('ok'))).resolves.toBe('ok');
  });

  it('never runs more requests at once than the cap', async () => {
    // Arrange
    const scheduler = makeScheduler({ maxConcurrent: 2 });
    let active = 0;
    let peak = 0;
    const releases: (() => void)[] = [];
    const request = () =>
      new Promise<void>((resolve) => {
        active++;
        peak = Math.max(peak, active);
        releases.push(() => {
          active--;
          resolve();
        });
      });

    // Act
    const all = Promise.all([1, 2, 3, 4].map(() => scheduler.run(request)));
    await flush();
    expect(active).toBe(2);
    while (releases.length > 0) {
      releases.shift()?.();
      await flush();
    }
    await all;

    // Assert
    expect(peak).toBe(2);
  });

  it('retries 429 with exponential backoff and full jitter', async () => {
    const sleep = vi.fn(() => Promise.resolve());
    const scheduler = makeScheduler({ sleep, random: () => 0.5, baseDelayMs: 100 });
    const request = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(httpError(429))
      .mockRejectedValueOnce(httpError(503))
      .mockResolvedValueOnce('ok');

    await expect(scheduler.run(request)).resolves.toBe('ok');

    expect(request).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls).toEqual([[50], [100]]);
  });

  it('waits for Retry-After when the server sends it', async () => {
    const sleep = vi.fn(() => Promise.resolve());
    const scheduler = makeScheduler({ sleep });
    const request = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(httpError(429, { 'Retry-After': '2' }))
      .mockResolvedValueOnce('ok');

    await scheduler.run(request);

    expect(sleep).toHaveBeenCalledWith(2000);
  });

  it('caps every wait at maxDelayMs', async () => {
    const sleep = vi.fn(() => Promise.resolve());
    const scheduler = makeScheduler({ sleep, maxDelayMs: 1000 });
    const request = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(httpError(429, { 'retry-after': '120' }))
      .mockResolvedValueOnce('ok');

    await scheduler.run(request);

    expect(sleep).toHaveBeenCalledWith(1000);
  });

  it('gives up after maxRetries and rethrows the last error', async () => {
    const scheduler = makeScheduler({ maxRetries: 2 });
    const request = vi.fn<() => Promise<string>>().mockRejectedValue(httpError(429));

    await expect(scheduler.run(request)).rejects.toMatchObject({ status: 429 });
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('does not retry client errors', async () => {
    const scheduler = makeScheduler();
    const request = vi.fn<() => Promise<string>>().mockRejectedValue(httpError(403));

    await expect(scheduler.run(request)).rejects.toMatchObject({ status: 403 });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('works with its default options', async () => {
    await expect(new ThrottledRequestScheduler().run(() => Promise.resolve(1))).resolves.toBe(1);
  });
});

describe('isRetryable', () => {
  it('retries throttling and gateway errors only', () => {
    expect([429, 502, 503, 504].every((status) => isRetryable(httpError(status)))).toBe(true);
    expect(isRetryable(httpError(500))).toBe(false);
    expect(isRetryable(new Error('network'))).toBe(false);
    expect(isRetryable('boom')).toBe(false);
  });
});

describe('retryAfterMs', () => {
  const now = Date.UTC(2026, 10, 27, 12);

  it('reads delta-seconds case-insensitively', () => {
    expect(retryAfterMs(httpError(429, { 'RETRY-AFTER': 3 }), now)).toBe(3000);
  });

  it('reads an HTTP date', () => {
    const later = new Date(now + 5000).toUTCString();
    expect(retryAfterMs(httpError(429, { 'retry-after': later }), now)).toBe(5000);
  });

  it('ignores missing or malformed headers', () => {
    expect(retryAfterMs(httpError(429), now)).toBeUndefined();
    expect(retryAfterMs(httpError(429, { 'retry-after': 'soon' }), now)).toBeUndefined();
    expect(retryAfterMs(httpError(429, { 'retry-after': true }), now)).toBeUndefined();
    expect(retryAfterMs(Object.assign(new Error('x'), { headers: null }), now)).toBeUndefined();
    expect(retryAfterMs(null, now)).toBeUndefined();
  });
});

describe('immediateScheduler', () => {
  it('runs the request directly', async () => {
    await expect(immediateScheduler.run(() => Promise.resolve('direct'))).resolves.toBe('direct');
  });
});

function makeScheduler(options: Partial<ConstructorParameters<typeof ThrottledRequestScheduler>[0]> = {}) {
  return new ThrottledRequestScheduler({ sleep: () => Promise.resolve(), random: () => 0, now: () => 0, ...options });
}

function httpError(status: number, headers: Record<string, unknown> = {}): Error {
  return Object.assign(new Error(`HTTP ${status}`), { status, headers });
}

async function flush() {
  for (let index = 0; index < 5; index++) await Promise.resolve();
}
