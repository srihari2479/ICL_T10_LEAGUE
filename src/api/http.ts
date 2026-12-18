import { API_BASE_URL, GET_RETRIES, REQUEST_TIMEOUT_MS } from './config';
import { ApiError, ApiErrorDetail } from './errors';
import { session } from './session';

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Query;
  body?: unknown;
  /** Send the bearer token (default true when a session exists). Set false for public calls. */
  auth?: boolean;
  /** Required by the backend for money-moving calls (checkout). */
  idempotencyKey?: string;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(API_BASE_URL + (path.startsWith('/') ? path : `/${path}`));
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Path segments from user input must never alter the route. */
export const seg = (value: string) => encodeURIComponent(value);

async function parseError(res: Response): Promise<ApiError> {
  let code = 'HTTP_ERROR';
  let message = `Request failed (${res.status})`;
  let details: ApiErrorDetail[] | undefined;
  let requestId = res.headers.get('x-request-id') ?? undefined;
  try {
    const data = await res.json();
    const e = data?.error;
    if (e) {
      code = e.code ?? code;
      message = e.message ?? message;
      details = Array.isArray(e.details) ? e.details : undefined;
      requestId = e.requestId ?? requestId;
    }
  } catch {
    /* non-JSON error body */
  }
  const retry = Number(res.headers.get('retry-after'));
  return new ApiError({
    status: res.status,
    code,
    message,
    details,
    requestId,
    retryAfterSeconds: Number.isFinite(retry) && retry > 0 ? retry : undefined,
  });
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const method = opts.method ?? 'GET';
  const token = opts.auth === false ? null : session.getToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (opts.idempotencyKey) headers['Idempotency-Key'] = opts.idempotencyKey;

  const maxAttempts = method === 'GET' ? GET_RETRIES + 1 : 1;
  let lastErr: ApiError | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), REQUEST_TIMEOUT_MS);
    const onAbort = () => timeout.abort();
    opts.signal?.addEventListener('abort', onAbort);
    try {
      const res = await fetch(buildUrl(path, opts.query), {
        method,
        headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        credentials: 'omit', // bearer-token API: never send ambient cookies cross-site
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        signal: timeout.signal,
      });
      if (res.ok) {
        if (res.status === 204) return undefined as T;
        return (await res.json()) as T;
      }
      const err = await parseError(res);
      if (err.status === 401 && token) session.clear(); // expired / revoked token
      lastErr = err;
      const transient = [502, 503, 504].includes(err.status);
      if (!(transient && attempt < maxAttempts)) throw err;
    } catch (e) {
      if (e instanceof ApiError) {
        if (!(attempt < maxAttempts && [502, 503, 504].includes(e.status))) throw e;
        lastErr = e;
      } else if (opts.signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      } else {
        const timedOut = timeout.signal.aborted;
        lastErr = new ApiError({
          status: 0,
          code: timedOut ? 'TIMEOUT' : 'NETWORK',
          message: timedOut ? 'Request timed out' : 'Network error',
        });
        if (attempt >= maxAttempts) throw lastErr;
      }
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onAbort);
    }
    await sleep(600 * attempt);
  }
  throw lastErr ?? new ApiError({ status: 0, code: 'NETWORK', message: 'Network error' });
}

export const http = {
  get: <T>(path: string, query?: Query, o: Omit<RequestOptions, 'method' | 'query' | 'body'> = {}) =>
    request<T>(path, { ...o, method: 'GET', query }),
  post: <T>(path: string, body?: unknown, o: Omit<RequestOptions, 'method' | 'body'> = {}) =>
    request<T>(path, { ...o, method: 'POST', body: body ?? {} }),
  patch: <T>(path: string, body: unknown, o: Omit<RequestOptions, 'method' | 'body'> = {}) =>
    request<T>(path, { ...o, method: 'PATCH', body }),
};
