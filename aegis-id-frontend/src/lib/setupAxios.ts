import axios from 'axios';
import { clearAuthSession, getAuthToken, LOGIN_PATH } from './authSession';

/**
 * Interceptores globales de Axios (JWT + manejo de 401).
 * Importar este módulo una sola vez desde main.tsx (efecto al cargar el módulo).
 */
export function setupAxiosInterceptors(): void {
  // Si en el futuro usas cookies de sesión con el mismo backend:
  // axios.defaults.withCredentials = true;

  axios.interceptors.request.use(
    (config) => {
      const token = getAuthToken();
      if (token) {
        config.headers = config.headers ?? {};
        (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const url = String(error.config?.url ?? '');

      // No limpiar sesión en fallo de credenciales en el propio login (evita bucles raros).
      const isLoginRequest = url.includes('/api/login');

      if (status === 401 && !isLoginRequest) {
        clearAuthSession();
        window.location.assign(LOGIN_PATH);
      }

      return Promise.reject(error);
    }
  );
}
