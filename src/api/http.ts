export type Sleep = (ms: number, signal?: AbortSignal) => Promise<void>;

export const sleep: Sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new Error('Aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new Error('Aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });

/**
 * Spaces calls so that at most one starts every `minIntervalMs`.
 * Slots are reserved synchronously, so concurrent callers queue up fairly.
 */
export class RateLimiter {
  private nextSlot = 0;

  constructor(
    private readonly minIntervalMs: number,
    private readonly now: () => number = Date.now,
    private readonly wait: Sleep = sleep,
  ) {}

  async acquire(signal?: AbortSignal): Promise<void> {
    const current = this.now();
    const slot = Math.max(current, this.nextSlot);
    this.nextSlot = slot + this.minIntervalMs;
    const delay = slot - current;
    if (delay > 0) await this.wait(delay, signal);
  }
}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
    readonly details?: string,
  ) {
    super(`HTTP ${status}${details ? `: ${details}` : ''}`);
    this.name = 'HttpError';
  }
}

export interface HttpClientOptions {
  baseUrl: string;
  /** Minimum delay between two requests (250 ms ≈ 4 req/s). */
  minIntervalMs?: number;
  maxRetries?: number;
  baseBackoffMs?: number;
  headers?: Record<string, string>;
  fetchFn?: typeof fetch;
  wait?: Sleep;
  now?: () => number;
  random?: () => number;
}

export interface RequestOptions {
  signal?: AbortSignal;
  method?: 'GET' | 'POST';
  body?: unknown;
  headers?: Record<string, string>;
}

const isRetryableStatus = (status: number) => status === 429 || status >= 500;

const isAbortError = (error: unknown) =>
  error instanceof Error && error.name === 'AbortError';

function retryAfterMs(response: Response, now: number): number | undefined {
  // MangaDex sends an epoch (seconds) in X-RateLimit-Retry-After.
  const mdRetry = response.headers.get('x-ratelimit-retry-after');
  if (mdRetry && /^\d+$/.test(mdRetry)) {
    return Math.max(0, Number(mdRetry) * 1000 - now);
  }
  const retryAfter = response.headers.get('retry-after');
  if (retryAfter && /^\d+$/.test(retryAfter)) return Number(retryAfter) * 1000;
  return undefined;
}

async function readErrorDetails(response: Response): Promise<string | undefined> {
  try {
    const body = (await response.json()) as {
      errors?: { title?: string; detail?: string | null }[];
      message?: string;
    };
    const first = body.errors?.[0];
    return first?.detail ?? first?.title ?? body.message ?? undefined;
  } catch {
    return undefined;
  }
}

export function createHttpClient(options: HttpClientOptions) {
  const {
    baseUrl,
    minIntervalMs = 250,
    maxRetries = 3,
    baseBackoffMs = 1000,
    headers: defaultHeaders = {},
    fetchFn = (...args) => fetch(...args),
    wait = sleep,
    now = Date.now,
    random = Math.random,
  } = options;
  const limiter = new RateLimiter(minIntervalMs, now, wait);

  async function request<T>(path: string, init: RequestOptions = {}): Promise<T> {
    const url = path.startsWith('http') ? path : `${baseUrl}${path}`;
    const { signal, method = 'GET', body, headers } = init;

    for (let attempt = 0; ; attempt++) {
      await limiter.acquire(signal);
      const backoff = baseBackoffMs * 2 ** attempt + Math.floor(random() * 250);
      let response: Response;
      try {
        response = await fetchFn(url, {
          method,
          signal,
          headers: {
            Accept: 'application/json',
            ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...defaultHeaders,
            ...headers,
          },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
      } catch (error) {
        if (isAbortError(error) || signal?.aborted || attempt >= maxRetries) throw error;
        await wait(backoff, signal);
        continue;
      }

      if (response.ok) return (await response.json()) as T;

      if (isRetryableStatus(response.status) && attempt < maxRetries) {
        await wait(retryAfterMs(response, now()) ?? backoff, signal);
        continue;
      }
      throw new HttpError(response.status, url, await readErrorDetails(response));
    }
  }

  return { request, get: <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal }) };
}

export type HttpClient = ReturnType<typeof createHttpClient>;
