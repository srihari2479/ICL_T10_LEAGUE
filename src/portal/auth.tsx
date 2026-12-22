import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, refreshSession, setAccessToken, setSessionLostHandler, type Session, type SessionUser } from './api';

type State = { status: 'loading' } | { status: 'anon' } | { status: 'authed'; user: SessionUser };
interface AuthCtx {
  state: State;
  signIn: (s: Session) => void;
  signOut: () => Promise<void>;
}
const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let live = true;
    setSessionLostHandler(() => setState({ status: 'anon' }));
    refreshSession().then((s) => { if (live) setState(s ? { status: 'authed', user: s.user } : { status: 'anon' }); });
    return () => { live = false; setSessionLostHandler(null); };
  }, []);

  const signIn = useCallback((s: Session) => { setAccessToken(s.accessToken); setState({ status: 'authed', user: s.user }); }, []);
  const signOut = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST', auth: false, body: {} }); } catch { /* cookie may already be gone */ }
    setAccessToken(null);
    setState({ status: 'anon' });
  }, []);

  const value = useMemo(() => ({ state, signIn, signOut }), [state, signIn, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth outside AuthProvider');
  return c;
}

export const isAdminRole = (r: string) => r === 'admin' || r === 'main_admin';
export const homeFor = (r: string) => (isAdminRole(r) ? '/admin' : '/portal');
