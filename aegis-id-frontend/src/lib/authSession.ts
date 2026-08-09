/** Clave del JSON de usuario en sessionStorage (incluye opcionalmente el JWT). */
export const SESSION_USER_KEY = 'usuario_unemi';

/** Clave alternativa si el token se guardó por separado (compatibilidad). */
export const AUTH_TOKEN_KEY = 'auth_token';

/** Ruta de inicio de sesión en tu router (tu app usa `/`, no `/login`). */
export const LOGIN_PATH = '/';

/**
 * Obtiene el JWT: primero del objeto guardado en `usuario_unemi` (campo `token`),
 * luego de la clave dedicada `auth_token`.
 */
export function getAuthToken(): string | null {
  const raw = sessionStorage.getItem(SESSION_USER_KEY);
  if (raw) {
    try {
      const u = JSON.parse(raw) as { token?: string };
      if (typeof u.token === 'string' && u.token.length > 0) return u.token;
    } catch {
      /* ignorar JSON inválido */
    }
  }
  const standalone = sessionStorage.getItem(AUTH_TOKEN_KEY);
  return standalone && standalone.length > 0 ? standalone : null;
}

export function clearAuthSession(): void {
  sessionStorage.removeItem(SESSION_USER_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
}
