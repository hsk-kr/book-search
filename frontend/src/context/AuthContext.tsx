import { createContext, useContext, useMemo, useState, PropsWithChildren } from 'react';

const storageKey = 'booker.auth';

type User = {
  id: number;
  username: string;
} | null;

interface AuthState {
  token: string | null;
  user: User;
}

export interface AuthContextValue extends AuthState {
  isAuthenticated: boolean;
  login: (payload: { token: string; user: NonNullable<User> }) => void;
  logout: () => void;
}

const defaultState: AuthState = { token: null, user: null };

const readStoredAuth = (): AuthState => {
  if (typeof window === 'undefined') {
    return defaultState;
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return defaultState;
    return JSON.parse(raw) as AuthState;
  } catch {
    return defaultState;
  }
};

const persistAuth = (data: AuthState) => {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(storageKey, JSON.stringify(data));
};

const clearAuth = () => {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.removeItem(storageKey);
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const stored = readStoredAuth();
  const [token, setToken] = useState<AuthState['token']>(stored.token);
  const [user, setUser] = useState<AuthState['user']>(stored.user);

  const login: AuthContextValue['login'] = (payload) => {
    const authState: AuthState = { token: payload.token, user: payload.user };
    setToken(authState.token);
    setUser(authState.user);
    persistAuth(authState);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    clearAuth();
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login,
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
