// Small fetch wrapper for the ICL T10 backend: keeps the access token in memory,
// refreshes it silently from the httpOnly cookie, and turns failures into readable errors.

export const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || (import.meta.env.DEV ? 'http://localhost:4000/api/v1' : '/api/v1')).replace(/\/$/, '');

export type Role = 'player' | 'franchise' | 'sponsor' | 'fan' | 'admin' | 'main_admin';
export interface SessionUser { id: string; role: Role; adminType?: string }
export interface Session { accessToken: string; user: SessionUser }

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

let accessToken: string | null = null;
let refreshing: Promise<Session | null> | null = null;
let onSessionLost: (() => void) | null = null;

export const setAccessToken = (t: string | null) => { accessToken = t; };
export const setSessionLostHandler = (fn: (() => void) | null) => { onSessionLost = fn; };

async function send(path: string, init: RequestInit & { auth?: boolean }): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.auth !== false && accessToken) headers.set('authorization', `Bearer ${accessToken}`);
  try {
    return await fetch(API_BASE + path, { ...init, headers, credentials: 'include' });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Cannot reach the server. Check your connection and try again.');
  }
}

/** Exchanges the refresh cookie for a new access token. Concurrent callers share one request. */
export function refreshSession(): Promise<Session | null> {
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await send('/auth/refresh', { method: 'POST', auth: false });
        if (!res.ok) { accessToken = null; return null; }
        const s = (await res.json()) as Session;
        accessToken = s.accessToken;
        return s;
      } catch { return null; }
      finally { setTimeout(() => { refreshing = null; }, 0); }
    })();
  }
  return refreshing;
}

async function toError(res: Response): Promise<ApiError> {
  let code = 'ERROR', message = 'Something went wrong. Please try again.';
  const fields: Record<string, string> = {};
  try {
    const body = await res.json();
    code = body?.error?.code ?? code;
    message = body?.error?.message ?? message;
    for (const i of body?.error?.details ?? []) if (i.path?.length) fields[i.path.join('.')] = i.message;
  } catch { /* non-JSON error body */ }
  if (res.status === 413) message = 'That file is too large. The limit is 5 MB.';
  return new ApiError(res.status, code, message, fields);
}

interface Opts { method?: string; body?: unknown; query?: Record<string, string | number | undefined>; form?: FormData; auth?: boolean }

async function request(path: string, o: Opts): Promise<Response> {
  const qs = o.query ? '?' + new URLSearchParams(Object.entries(o.query).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])).toString() : '';
  const init: RequestInit & { auth?: boolean } = { method: o.method ?? (o.body || o.form ? 'POST' : 'GET'), auth: o.auth };
  if (o.form) init.body = o.form;
  else if (o.body !== undefined) { init.body = JSON.stringify(o.body); init.headers = { 'content-type': 'application/json' }; }
  let res = await send(path + qs, init);
  if (res.status === 401 && o.auth !== false) {
    const s = await refreshSession();
    if (!s) { onSessionLost?.(); throw await toError(res); }
    res = await send(path + qs, init);
  }
  if (!res.ok) throw await toError(res);
  return res;
}

export async function api<T = unknown>(path: string, o: Opts = {}): Promise<T> {
  const res = await request(path, o);
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export async function apiBlob(path: string): Promise<Blob> {
  return (await request(path, {})).blob();
}
