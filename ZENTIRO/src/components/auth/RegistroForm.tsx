'use client';

/**
 * Formulario de registro
 */

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { crearEsquemaRegistro, type RegistroInput } from '@/lib/validations/auth';
import { registrarse } from '@/app/actions/auth';
import { useAuth } from '@/contexts/AuthContext';
import { useIdioma } from '@/contexts/IdiomaContext';
import { Eye, EyeOff, Loader2, Mail, Lock, User, Check, X } from 'lucide-react';

const textos = {
  es: {
    titulo: 'Crea tu cuenta',
    subtitulo: 'Comienza tu viaje fitness con IA',
    nombre: 'Nombre completo',
    nombrePlaceholder: 'Juan García',
    email: 'Email',
    emailPlaceholder: 'tu@email.com',
    contrasena: 'Contraseña',
    contrasenaPlaceholder: '••••••••',
    confirmar: 'Confirmar contraseña',
    confirmarPlaceholder: '••••••••',
    registrar: 'Crear cuenta',
    registrando: 'Creando cuenta...',
    oGoogle: 'o regístrate con',
    google: 'Google',
    yaCuenta: '¿Ya tienes cuenta?',
    inicia: 'Inicia sesión',
    aceptoPrefijo: 'Acepto los',
    terminosLink: 'Términos y Condiciones',
    aceptoY: 'y la',
    privacidadLink: 'Política de Privacidad',
    requisitos: {
      minimo: 'Al menos 8 caracteres',
      mayuscula: 'Una letra mayúscula',
      minuscula: 'Una letra minúscula',
      numero: 'Un número',
    },
    exito: '¡Cuenta creada! Revisa tu email para confirmarla.',
  },
  en: {
    titulo: 'Create your account',
    subtitulo: 'Start your AI-powered fitness journey',
    nombre: 'Full name',
    nombrePlaceholder: 'John Doe',
    email: 'Email',
    emailPlaceholder: 'you@email.com',
    contrasena: 'Password',
    contrasenaPlaceholder: '••••••••',
    confirmar: 'Confirm password',
    confirmarPlaceholder: '••••••••',
    registrar: 'Create account',
    registrando: 'Creating account...',
    oGoogle: 'or sign up with',
    google: 'Google',
    yaCuenta: 'Already have an account?',
    inicia: 'Sign in',
    aceptoPrefijo: 'I agree to the',
    terminosLink: 'Terms and Conditions',
    aceptoY: 'and the',
    privacidadLink: 'Privacy Policy',
    requisitos: {
      minimo: 'At least 8 characters',
      mayuscula: 'One uppercase letter',
      minuscula: 'One lowercase letter',
      numero: 'One number',
    },
    exito: 'Account created! Check your email to confirm it.',
  },
};

export function RegistroForm() {
  const { idioma } = useIdioma();
  const t = textos[idioma];
  const { iniciarSesionConGoogle } = useAuth();

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [isPending, startTransition] = useTransition();

  const esquema = crearEsquemaRegistro(idioma);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegistroInput>({
    resolver: zodResolver(esquema),
    mode: 'onChange',
  });

  const contrasena = watch('contrasena', '');

  // Validaciones de contraseña en tiempo real
  const validaciones = {
    minimo: contrasena.length >= 8,
    mayuscula: /[A-Z]/.test(contrasena),
    minuscula: /[a-z]/.test(contrasena),
    numero: /[0-9]/.test(contrasena),
  };

  const onSubmit = async (data: RegistroInput) => {
    setError(null);
    setExito(false);

    const formData = new FormData();
    formData.append('nombre', data.nombre);
    formData.append('email', data.email);
    formData.append('contrasena', data.contrasena);
    formData.append('confirmarContrasena', data.confirmarContrasena);

    startTransition(async () => {
      const resultado = await registrarse(formData);

      if (resultado.error) {
        setError(resultado.error);
      } else {
        setExito(true);
      }
    });
  };

  const handleGoogleLogin = async () => {
    setError(null);
    const resultado = await iniciarSesionConGoogle();
    if (resultado.error) {
      setError(resultado.error);
    }
  };

  const cargando = isSubmitting || isPending;

  if (exito) {
    return (
      <div className="w-full max-w-md mx-auto text-center">
        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mail className="h-8 w-8 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">{t.exito}</h2>
        <p className="text-gray-400 mb-8">
          {idioma === 'es'
            ? 'Hemos enviado un enlace de confirmación a tu email. Por favor, revisa tu bandeja de entrada.'
            : "We've sent a confirmation link to your email. Please check your inbox."}
        </p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 bg-emerald-500 text-black font-semibold rounded-lg hover:bg-emerald-400 transition-colors"
        >
          {t.inicia}
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">{t.titulo}</h1>
        <p className="text-gray-400">{t.subtitulo}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Error general */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
            <p className="text-red-400 text-sm text-center">{error}</p>
          </div>
        )}

        {/* Nombre */}
        <div>
          <label
            htmlFor="nombre"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            {t.nombre}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-gray-500" />
            </div>
            <input
              {...register('nombre')}
              type="text"
              id="nombre"
              autoComplete="name"
              placeholder={t.nombrePlaceholder}
              className={`
                block w-full pl-10 pr-4 py-3 bg-gray-900/50 border rounded-lg
                text-white placeholder-gray-500
                focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500
                transition-colors
                ${errors.nombre ? 'border-red-500' : 'border-gray-700'}
              `}
              disabled={cargando}
            />
          </div>
          {errors.nombre && (
            <p className="mt-2 text-sm text-red-400">{errors.nombre.message}</p>
          )}
        </div>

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
          <label
            htmlFor="contrasena"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            {t.contrasena}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-500" />
            </div>
            <input
              {...register('contrasena')}
              type={mostrarContrasena ? 'text' : 'password'}
              id="contrasena"
              autoComplete="new-password"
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

          {/* Indicadores de requisitos */}
          {contrasena.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {Object.entries(validaciones).map(([key, cumple]) => (
                <div
                  key={key}
                  className={`flex items-center gap-2 text-xs ${
                    cumple ? 'text-emerald-400' : 'text-gray-500'
                  }`}
                >
                  {cumple ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <X className="h-3 w-3" />
                  )}
                  {t.requisitos[key as keyof typeof t.requisitos]}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Confirmar contraseña */}
        <div>
          <label
            htmlFor="confirmarContrasena"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            {t.confirmar}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-500" />
            </div>
            <input
              {...register('confirmarContrasena')}
              type={mostrarConfirmar ? 'text' : 'password'}
              id="confirmarContrasena"
              autoComplete="new-password"
              placeholder={t.confirmarPlaceholder}
              className={`
                block w-full pl-10 pr-12 py-3 bg-gray-900/50 border rounded-lg
                text-white placeholder-gray-500
                focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500
                transition-colors
                ${errors.confirmarContrasena ? 'border-red-500' : 'border-gray-700'}
              `}
              disabled={cargando}
            />
            <button
              type="button"
              onClick={() => setMostrarConfirmar(!mostrarConfirmar)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              tabIndex={-1}
            >
              {mostrarConfirmar ? (
                <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-400" />
              ) : (
                <Eye className="h-5 w-5 text-gray-500 hover:text-gray-400" />
              )}
            </button>
          </div>
          {errors.confirmarContrasena && (
            <p className="mt-2 text-sm text-red-400">
              {errors.confirmarContrasena.message}
            </p>
          )}
        </div>

        {/* Aceptación de términos */}
        <label className="flex items-start gap-3 text-sm text-gray-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={aceptaTerminos}
            onChange={(e) => setAceptaTerminos(e.target.checked)}
            disabled={cargando}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-700 bg-gray-900/50 text-emerald-500 focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-0"
          />
          <span>
            {t.aceptoPrefijo}{' '}
            <Link
              href="/terminos"
              target="_blank"
              className="text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              {t.terminosLink}
            </Link>{' '}
            {t.aceptoY}{' '}
            <Link
              href="/privacidad"
              target="_blank"
              className="text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              {t.privacidadLink}
            </Link>
          </span>
        </label>

        {/* Botón de submit */}
        <button
          type="submit"
          disabled={cargando || !aceptaTerminos}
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
              {t.registrando}
            </>
          ) : (
            t.registrar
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

      {/* Link a login */}
      <p className="mt-8 text-center text-gray-400">
        {t.yaCuenta}{' '}
        <Link
          href="/login"
          className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
        >
          {t.inicia}
        </Link>
      </p>
    </div>
  );
}
