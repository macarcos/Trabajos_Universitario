'use client';

/**
 * Formulario de inicio de sesión
 * Usa el cliente de Supabase del navegador para setear cookies correctamente
 */

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { crearEsquemaLogin, type LoginInput } from '@/lib/validations/auth';
import { useAuth } from '@/contexts/AuthContext';
import { useIdioma } from '@/contexts/IdiomaContext';
import { Eye, EyeOff, Loader2, Mail, Lock } from 'lucide-react';

const textos = {
  es: {
    titulo: 'Inicia sesión',
    subtitulo: 'Bienvenido de vuelta',
    email: 'Email',
    emailPlaceholder: 'tu@email.com',
    contrasena: 'Contraseña',
    contrasenaPlaceholder: '••••••••',
    olvidaste: '¿Olvidaste tu contraseña?',
    iniciar: 'Iniciar sesión',
    iniciando: 'Iniciando...',
    oGoogle: 'o continúa con',
    google: 'Google',
    noCuenta: '¿No tienes cuenta?',
    registrate: 'Regístrate',
    errorGeneral: 'Error al iniciar sesión',
  },
  en: {
    titulo: 'Sign in',
    subtitulo: 'Welcome back',
    email: 'Email',
    emailPlaceholder: 'you@email.com',
    contrasena: 'Password',
    contrasenaPlaceholder: '••••••••',
    olvidaste: 'Forgot your password?',
    iniciar: 'Sign in',
    iniciando: 'Signing in...',
    oGoogle: 'or continue with',
    google: 'Google',
    noCuenta: "Don't have an account?",
    registrate: 'Sign up',
    errorGeneral: 'Error signing in',
  },
};

export function LoginForm() {
  const { idioma } = useIdioma();
  const t = textos[idioma];
  const searchParams = useSearchParams();
  const { iniciarSesion, iniciarSesionConGoogle, cargando: authCargando } = useAuth();

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get('error') || null
  );
  const [isLoading, setIsLoading] = useState(false);

  const esquema = crearEsquemaLogin(idioma);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(esquema),
  });

  const onSubmit = async (data: LoginInput) => {
    setError(null);
    setIsLoading(true);

    // Usar el cliente del navegador (AuthContext) para el login
    // Esto asegura que las cookies se setean correctamente en el browser
    const resultado = await iniciarSesion(data.email, data.contrasena);

    if (resultado.error) {
      setError(resultado.error);
      setIsLoading(false);
    } else {
      // Navegación completa para que el middleware vea las nuevas cookies
      const redirect = searchParams.get('redirect') || '/dashboard';
      window.location.href = redirect;
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    const resultado = await iniciarSesionConGoogle();
    if (resultado.error) {
      setError(resultado.error);
    }
  };

  const cargando = isSubmitting || isLoading || authCargando;

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">{t.titulo}</h1>
        <p className="text-gray-400">{t.subtitulo}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Error general */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
            <p className="text-red-400 text-sm text-center">{error}</p>
          </div>
        )}

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            {t.email}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-500" />
            </div>
            <input
              {...register('email')}
              type="email"
              id="email"
              autoComplete="email"
              placeholder={t.emailPlaceholder}
              className={`
                block w-full pl-10 pr-4 py-3 bg-gray-900/50 border rounded-lg
                text-white placeholder-gray-500
                focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500
                transition-colors
                ${errors.email ? 'border-red-500' : 'border-gray-700'}
              `}
              disabled={cargando}
            />
          </div>
          {errors.email && (
            <p className="mt-2 text-sm text-red-400">{errors.email.message}</p>
          )}
        </div>

        {/* Contraseña */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="contrasena"
              className="block text-sm font-medium text-gray-300"
            >
              {t.contrasena}
            </label>
            <Link
              href="/recuperar-contrasena"
              className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              {t.olvidaste}
            </Link>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-500" />
            </div>
            <input
              {...register('contrasena')}
              type={mostrarContrasena ? 'text' : 'password'}
              id="contrasena"
              autoComplete="current-password"
              placeholder={t.contrasenaPlaceholder}
              className={`
                block w-full pl-10 pr-12 py-3 bg-gray-900/50 border rounded-lg
                text-white placeholder-gray-500
                focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500
                transition-colors
                ${errors.contrasena ? 'border-red-500' : 'border-gray-700'}
              `}
              disabled={cargando}
            />
            <button
              type="button"
              onClick={() => setMostrarContrasena(!mostrarContrasena)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              tabIndex={-1}
            >
              {mostrarContrasena ? (
                <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-500 hover:text-gray-400" />
              )}
            </button>
          </div>
          {errors.contrasena && (
            <p className="mt-2 text-sm text-red-400">
              {errors.contrasena.message}
            </p>
          )}
        </div>

        {/* Botón de submit */}
        <button
          type="submit"
          disabled={cargando}
          className={`
            w-full py-3 px-4 rounded-lg font-semibold text-black
            bg-gradient-to-r from-emerald-400 to-emerald-500
            hover:from-emerald-500 hover:to-emerald-600
            focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2 focus:ring-offset-gray-900
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
            flex items-center justify-center gap-2
          `}
        >
          {cargando ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {t.iniciando}
            </>
          ) : (
            t.iniciar
          )}
        </button>

        {/* Separador */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-700" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-gray-950 text-gray-500">{t.oGoogle}</span>
          </div>
        </div>

        {/* Google OAuth */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={cargando}
          className={`
            w-full py-3 px-4 rounded-lg font-medium
            bg-white text-gray-900
            hover:bg-gray-100
            focus:outline-none focus:ring-2 focus:ring-gray-500/50 focus:ring-offset-2 focus:ring-offset-gray-900
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
            flex items-center justify-center gap-3
          `}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {t.google}
        </button>
      </form>

      {/* Link a registro */}
      <p className="mt-8 text-center text-gray-400">
        {t.noCuenta}{' '}
        <Link
          href="/registro"
          className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
        >
          {t.registrate}
        </Link>
      </p>
    </div>
  );
}
