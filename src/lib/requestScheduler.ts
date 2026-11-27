/**
 * Runs CDF requests through a concurrency cap and retries throttled or
 * transient failures with exponential backoff and full jitter, honouring
 * `Retry-After`. See the dm-limits-and-best-practices skill and
 * https://docs.cognite.com/cdf/dm/dm_reference/dm_limits_and_restrictions.
 */
export interface RequestScheduler {
  run<T>(request: () => Promise<T>): Promise<T>;
}

export type RequestSchedulerOptions = {
  /** Requests in flight at once. */
  maxConcurrent: number;
  /** Retries after the first attempt, for retryable failures only. */
  maxRetries: number;
  /** Backoff base; attempt n waits up to baseDelayMs * 2^n (before jitter). */
  baseDelayMs: number;
  /** Upper bound for any single wait, including Retry-After. */
  maxDelayMs: number;
  sleep: (ms: number) => Promise<void>;
  /** Returns a number in [0, 1). */
  random: () => number;
  now: () => number;
};

export const DEFAULT_SCHEDULER_OPTIONS: RequestSchedulerOptions = {
  maxConcurrent: 8,
  maxRetries: 3,
  baseDelayMs: 500,
  maxDelayMs: 10_000,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random: Math.random,
  now: Date.now,
};

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

function readStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('status' in error)) return undefined;
  return typeof error.status === 'number' ? error.status : undefined;
}

export function isRetryable(error: unknown): boolean {
  const status = readStatus(error);
  return status !== undefined && RETRYABLE_STATUSES.has(status);
}

/** Retry-After in milliseconds (delta-seconds or HTTP date), or undefined. */
export function retryAfterMs(error: unknown, now: number): number | undefined {
  if (typeof error !== 'object' || error === null || !('headers' in error)) return undefined;
  const headers: unknown = error.headers;
  if (typeof headers !== 'object' || headers === null) return undefined;
  const entry = Object.entries(headers).find(([name]) => name.toLowerCase() === 'retry-after');
  const value: unknown = entry?.[1];
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(String(value));
  return Number.isNaN(date) ? undefined : Math.max(0, date - now);
}

export class ThrottledRequestScheduler implements RequestScheduler {
  private readonly options: RequestSchedulerOptions;
  private active = 0;
  private readonly queue: (() => void)[] = [];

  constructor(options: Partial<RequestSchedulerOptions> = {}) {
    this.options = { ...DEFAULT_SCHEDULER_OPTIONS, ...options };
  }

  async run<T>(request: () => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.withSlot(request);
      } catch (error) {
        if (attempt >= this.options.maxRetries || !isRetryable(error)) throw error;
        // Wait outside the slot so a backing-off request doesn't block others.
        await this.options.sleep(this.delayFor(attempt, error));
      }
    }
  }

  private delayFor(attempt: number, error: unknown): number {
    const { baseDelayMs, maxDelayMs, random, now } = this.options;
    const fromHeader = retryAfterMs(error, now());
    if (fromHeader !== undefined) return Math.min(fromHeader, maxDelayMs);
    // Full jitter: uniform in [0, base * 2^attempt].
    return Math.min(maxDelayMs, Math.floor(random() * baseDelayMs * 2 ** attempt));
  }

  private async withSlot<T>(request: () => Promise<T>): Promise<T> {
    if (this.active >= this.options.maxConcurrent) {
      await new Promise<void>((resolve) => this.queue.push(resolve));
    }
    this.active++;
    try {
      return await request();
    } finally {
      this.active--;
      this.queue.shift()?.();
    }
  }
}

/** Runs requests directly; for tests and tools that already control concurrency. */
export const immediateScheduler: RequestScheduler = { run: (request) => request() };
