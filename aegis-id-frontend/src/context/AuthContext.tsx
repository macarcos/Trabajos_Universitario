import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SESSION_USER_KEY, clearAuthSession } from '../lib/authSession';

export const USER_ROLES = [
  'Admin',
  'Estudiante',
  'Docente',
  'Administrativo',
  'Visitante',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type SessionUser = {
  id?: number;
  tipo_persona?: UserRole;
  nombre?: string;
  usuario?: string;
  [key: string]: unknown;
};

export { AUTH_TOKEN_KEY, SESSION_USER_KEY } from '../lib/authSession';

export function readStoredUser(): SessionUser | null {
  const raw = sessionStorage.getItem(SESSION_USER_KEY);
  if (!raw) return null;
  try {
    const u = JSON.parse(raw) as SessionUser;
    if (u?.id == null || !u?.tipo_persona) return null;
    return u;
  } catch {
    return null;
  }
}

type AuthContextValue = {
  user: SessionUser | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  refreshUser: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => readStoredUser());

  const refreshUser = useCallback(() => {
    setUser(readStoredUser());
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
  }, []);

  useEffect(() => {
    const onFocus = () => refreshUser();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      role: (user?.tipo_persona as UserRole) ?? null,
      isAuthenticated: !!user,
      refreshUser,
      logout,
    }),
    [user, refreshUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
