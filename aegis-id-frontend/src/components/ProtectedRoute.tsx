import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, type UserRole } from '../context/AuthContext';

/** Ruta por defecto según rol cuando el usuario no puede acceder a la ruta pedida. */
export function defaultRouteForRole(role: UserRole): string {
  if (role === 'Admin') return '/dashboard';
  if (role === 'Visitante') return '/solicitar-acceso';
  return '/ecampus';
}

type ProtectedRouteProps = {
  children: ReactNode;
  /** Si se omite o está vacío, basta con estar autenticado (cualquier rol válido en sesión). */
  allowedRoles?: UserRole[];
};

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !role) {
    return <Navigate to="/" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to={defaultRouteForRole(role)} replace />;
  }

  return <>{children}</>;
}
