'use client';

/**
 * Formulario de recuperación de contraseña
 */

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  crearEsquemaRecuperarContrasena,
  type RecuperarContrasenaInput,
} from '@/lib/validations/auth';
import { recuperarContrasena } from '@/app/actions/auth';
import { useIdioma } from '@/contexts/IdiomaContext';
import { Loader2, Mail, ArrowLeft, CheckCircle } from 'lucide-react';

const textos = {
  es: {
    titulo: 'Recupera tu contraseña',
    subtitulo: 'Te enviaremos un enlace para restablecer tu contraseña',
    email: 'Email',
    emailPlaceholder: 'tu@email.com',
    enviar: 'Enviar enlace',
    enviando: 'Enviando...',
    volver: 'Volver a inicio de sesión',
    exitoTitulo: 'Revisa tu email',
    exitoMensaje:
      'Si existe una cuenta con ese email, recibirás un enlace para restablecer tu contraseña.',
  },
  en: {
    titulo: 'Recover your password',
    subtitulo: "We'll send you a link to reset your password",
    email: 'Email',
    emailPlaceholder: 'you@email.com',
    enviar: 'Send link',
    enviando: 'Sending...',
    volver: 'Back to sign in',
    exitoTitulo: 'Check your email',
    exitoMensaje:
      "If an account exists with that email, you'll receive a link to reset your password.",
  },
};

export function RecuperarContrasenaForm() {
  const { idioma } = useIdioma();
  const t = textos[idioma];

  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [isPending, startTransition] = useTransition();

  const esquema = crearEsquemaRecuperarContrasena(idioma);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RecuperarContrasenaInput>({
    resolver: zodResolver(esquema),
  });

  const onSubmit = async (data: RecuperarContrasenaInput) => {
    setError(null);

    const formData = new FormData();
    formData.append('email', data.email);

    startTransition(async () => {
      const resultado = await recuperarContrasena(formData);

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
          className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.volver}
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
              {t.enviando}
            </>
          ) : (
            t.enviar
          )}
        </button>
      </form>

      {/* Link a login */}
      <div className="mt-8 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.volver}
        </Link>
      </div>
    </div>
  );
}
