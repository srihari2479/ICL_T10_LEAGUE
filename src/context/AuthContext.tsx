import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, session } from '../api';
import type { SessionUser } from '../api';

interface AuthContextType {
  user: SessionUser | null;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SessionUser | null>(() => session.getUser());

  // Keeps every tab-local consumer in sync with sign-in, sign-out and 401-driven expiry.
  useEffect(() => {
    const unsubscribe = session.subscribe(setUser);
    return () => void unsubscribe();
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* session is cleared locally regardless */
    }
  }, []);

  return <AuthContext.Provider value={{ user, isAuthenticated: !!user, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
