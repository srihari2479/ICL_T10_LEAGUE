/**
 * Access-token holder.
 *
 * The backend issues a 12h bearer JWT and no refresh token / httpOnly cookie, so the token has to live in JS.
 * sessionStorage (tab-scoped, cleared on tab close) is used instead of localStorage to shrink the exposure window.
 * Recommendation to backend: move to httpOnly SameSite cookies + short-lived access tokens + refresh rotation.
 */
const KEY = 'icl_session_v1';

export interface SessionUser {
  _id: string;
  name?: string | null;
  mobile?: string | null;
  email?: string | null;
  roles: string[];
  franchiseIds?: string[];
  brandIds?: string[];
}

interface Stored {
  token: string;
  user: SessionUser;
}

type Listener = (user: SessionUser | null) => void;
const listeners = new Set<Listener>();
let cache: Stored | null | undefined;

function jwtExpiryMs(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const exp = JSON.parse(json).exp;
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function read(): Stored | null {
  if (cache !== undefined) return cache;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return (cache = null);
    const parsed = JSON.parse(raw) as Stored;
    const exp = jwtExpiryMs(parsed.token);
    if (!parsed.token || !parsed.user || (exp !== null && exp - 30_000 <= Date.now())) {
      sessionStorage.removeItem(KEY);
      return (cache = null);
    }
    return (cache = parsed);
  } catch {
    return (cache = null);
  }
}

export const session = {
  getToken(): string | null {
    return read()?.token ?? null;
  },
  getUser(): SessionUser | null {
    return read()?.user ?? null;
  },
  set(token: string, user: SessionUser) {
    cache = { token, user };
    try {
      sessionStorage.setItem(KEY, JSON.stringify(cache));
    } catch {
      /* storage blocked: keep in memory only */
    }
    listeners.forEach((l) => l(user));
  },
  updateUser(user: SessionUser) {
    const cur = read();
    if (cur) this.set(cur.token, user);
  },
  clear() {
    cache = null;
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l(null));
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
