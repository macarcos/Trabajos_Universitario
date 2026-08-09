'use client';

/**
 * Formulario de restablecimiento de contraseña
 */

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  crearEsquemaRestablecerContrasena,
  type RestablecerContrasenaInput,
} from '@/lib/validations/auth';
import { restablecerContrasena } from '@/app/actions/auth';
import { useIdioma } from '@/contexts/IdiomaContext';
import { Eye, EyeOff, Loader2, Lock, Check, X, CheckCircle } from 'lucide-react';
import Link from 'next/link';

const textos = {
  es: {
    titulo: 'Nueva contraseña',
    subtitulo: 'Ingresa tu nueva contraseña',
    contrasena: 'Nueva contraseña',
    contrasenaPlaceholder: '••••••••',
    confirmar: 'Confirmar contraseña',
    confirmarPlaceholder: '••••••••',
    actualizar: 'Actualizar contraseña',
    actualizando: 'Actualizando...',
    requisitos: {
      minimo: 'Al menos 8 caracteres',
      mayuscula: 'Una letra mayúscula',
      minuscula: 'Una letra minúscula',
      numero: 'Un número',
    },
    exitoTitulo: '¡Contraseña actualizada!',
    exitoMensaje: 'Tu contraseña ha sido actualizada correctamente.',
    iniciarSesion: 'Iniciar sesión',
  },
  en: {
    titulo: 'New password',
    subtitulo: 'Enter your new password',
    contrasena: 'New password',
    contrasenaPlaceholder: '••••••••',
    confirmar: 'Confirm password',
    confirmarPlaceholder: '••••••••',
    actualizar: 'Update password',
    actualizando: 'Updating...',
    requisitos: {
      minimo: 'At least 8 characters',
      mayuscula: 'One uppercase letter',
      minuscula: 'One lowercase letter',
      numero: 'One number',
    },
    exitoTitulo: 'Password updated!',
    exitoMensaje: 'Your password has been updated successfully.',
    iniciarSesion: 'Sign in',
  },
};

export function RestablecerContrasenaForm() {
  const { idioma } = useIdioma();
  const t = textos[idioma];

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [isPending, startTransition] = useTransition();

  const esquema = crearEsquemaRestablecerContrasena(idioma);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RestablecerContrasenaInput>({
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

  const onSubmit = async (data: RestablecerContrasenaInput) => {
    setError(null);

    const formData = new FormData();
    formData.append('contrasena', data.contrasena);
    formData.append('confirmarContrasena', data.confirmarContrasena);

    startTransition(async () => {
      const resultado = await restablecerContrasena(formData);

      if (resultado.error) {
        setError(resultado.error);
      } else {
        setExito(true);
      }
    });
  };

  const cargando = isSubmitting || isPending;

  if (exito) {
    return (
      <div className="w-full max-w-md mx-auto text-center">
        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-8 w-8 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">{t.exitoTitulo}</h2>
        <p className="text-gray-400 mb-8">{t.exitoMensaje}</p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 bg-emerald-500 text-black font-semibold rounded-lg hover:bg-emerald-400 transition-colors"
        >
          {t.iniciarSesion}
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

        {/* Nueva contraseña */}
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
              {t.actualizando}
            </>
          ) : (
            t.actualizar
          )}
        </button>
      </form>
    </div>
  );
}
