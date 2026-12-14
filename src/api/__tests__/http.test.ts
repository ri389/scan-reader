import { createHttpClient, HttpError, RateLimiter } from '../http';

function fakeClock() {
  let time = 0;
  const waits: number[] = [];
  return {
    now: () => time,
    wait: async (ms: number) => {
      waits.push(ms);
      time += ms;
    },
    waits,
  };
}

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers });

describe('RateLimiter', () => {
  it('spaces concurrent calls by the minimum interval', async () => {
    const clock = fakeClock();
    const limiter = new RateLimiter(250, clock.now, async (ms) => {
      clock.waits.push(ms);
    });
    await Promise.all([limiter.acquire(), limiter.acquire(), limiter.acquire()]);
    expect(clock.waits).toEqual([250, 500]);
  });
});

describe('createHttpClient', () => {
  const setup = (responses: (Response | Error)[]) => {
    const clock = fakeClock();
    const fetchFn = jest.fn(async () => {
      const next = responses.shift();
      if (!next) throw new Error('no more responses');
      if (next instanceof Error) throw next;
      return next;
    });
    const client = createHttpClient({
      baseUrl: 'https://api.test',
      minIntervalMs: 0,
      baseBackoffMs: 1000,
      fetchFn: fetchFn as unknown as typeof fetch,
      wait: clock.wait,
      now: clock.now,
      random: () => 0,
    });
    return { client, fetchFn, clock };
  };

  it('returns parsed JSON', async () => {
    const { client, fetchFn } = setup([json(200, { ok: true })]);
    await expect(client.get('/manga')).resolves.toEqual({ ok: true });
    expect(fetchFn).toHaveBeenCalledWith('https://api.test/manga', expect.any(Object));
  });

  it('retries 429 with exponential backoff', async () => {
    const { client, fetchFn, clock } = setup([json(429, {}), json(429, {}), json(200, { ok: 1 })]);
    await expect(client.get('/x')).resolves.toEqual({ ok: 1 });
    expect(fetchFn).toHaveBeenCalledTimes(3);
    expect(clock.waits).toEqual([1000, 2000]);
  });

  it('honours the MangaDex retry-after header', async () => {
    const { client, clock } = setup([
      json(429, {}, { 'X-RateLimit-Retry-After': '5' }),
      json(200, {}),
    ]);
    await client.get('/x');
    expect(clock.waits).toEqual([5000]);
  });

  it('gives up after maxRetries', async () => {
    const { client, fetchFn } = setup([json(503, {}), json(503, {}), json(503, {}), json(503, {})]);
    await expect(client.get('/x')).rejects.toMatchObject({ status: 503 });
    expect(fetchFn).toHaveBeenCalledTimes(4);
  });

  it('does not retry client errors and exposes the API detail', async () => {
    const { client, fetchFn } = setup([
      json(400, { result: 'error', errors: [{ title: 'Bad', detail: 'limit too high' }] }),
    ]);
    const error = await client.get('/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).message).toContain('limit too high');
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('retries network failures', async () => {
    const { client } = setup([new TypeError('Network request failed'), json(200, { ok: 2 })]);
    await expect(client.get('/x')).resolves.toEqual({ ok: 2 });
  });
});
