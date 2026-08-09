'use client';

/**
 * Pantalla de verificación de email pendiente
 */

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useIdioma } from '@/contexts/IdiomaContext';
import { reenviarVerificacion, cerrarSesion } from '@/app/actions/auth';
import { Mail, Loader2, RefreshCw, LogOut, CheckCircle } from 'lucide-react';

const textos = {
  es: {
    titulo: 'Verifica tu email',
    subtitulo: 'Hemos enviado un enlace de verificación a',
    instrucciones:
      'Haz clic en el enlace del email para activar tu cuenta y acceder a todas las funciones.',
    noRecibiste: '¿No recibiste el email?',
    reenviar: 'Reenviar email',
    reenviando: 'Reenviando...',
    reenviado: '¡Email reenviado!',
    cerrarSesion: 'Cerrar sesión',
    revisar: 'Ya verifiqué mi email',
    verificando: 'Verificando...',
    consejos: {
      titulo: 'Consejos:',
      spam: 'Revisa tu carpeta de spam o correo no deseado',
      espera: 'El email puede tardar unos minutos en llegar',
      correcto: 'Asegúrate de que el email es correcto',
    },
  },
  en: {
    titulo: 'Verify your email',
    subtitulo: "We've sent a verification link to",
    instrucciones:
      'Click the link in the email to activate your account and access all features.',
    noRecibiste: "Didn't receive the email?",
    reenviar: 'Resend email',
    reenviando: 'Resending...',
    reenviado: 'Email resent!',
    cerrarSesion: 'Sign out',
    revisar: 'I verified my email',
    verificando: 'Verifying...',
    consejos: {
      titulo: 'Tips:',
      spam: 'Check your spam or junk folder',
      espera: 'The email may take a few minutes to arrive',
      correcto: 'Make sure the email address is correct',
    },
  },
};

export function VerificarEmail() {
  const { idioma } = useIdioma();
  const t = textos[idioma];
  const router = useRouter();
  const { user, refrescarPerfil } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [reenviado, setReenviado] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [verificando, setVerificando] = useState(false);

  const handleReenviar = async () => {
    setError(null);
    setReenviado(false);

    startTransition(async () => {
      const resultado = await reenviarVerificacion();

      if (resultado.error) {
        setError(resultado.error);
      } else {
        setReenviado(true);
        // Ocultar mensaje después de 5 segundos
        setTimeout(() => setReenviado(false), 5000);
      }
    });
  };

  const handleVerificar = async () => {
    setVerificando(true);
    await refrescarPerfil();
    router.refresh();
    setVerificando(false);
  };

  const handleCerrarSesion = async () => {
    await cerrarSesion();
  };

  return (
    <div className="w-full max-w-md mx-auto text-center">
      {/* Icono */}
      <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <Mail className="h-10 w-10 text-emerald-400" />
      </div>

      {/* Título */}
      <h1 className="text-3xl font-bold text-white mb-2">{t.titulo}</h1>

      {/* Email del usuario */}
      <p className="text-gray-400 mb-2">{t.subtitulo}</p>
      <p className="text-emerald-400 font-medium mb-6">{user?.email}</p>

      {/* Instrucciones */}
      <p className="text-gray-400 mb-8">{t.instrucciones}</p>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 mb-6">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Mensaje de reenviado */}
      {reenviado && (
        <div className="bg-emerald-500/10 border border-emerald-500/50 rounded-lg p-4 mb-6 flex items-center justify-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-400" />
          <p className="text-emerald-400 text-sm">{t.reenviado}</p>
        </div>
      )}

      {/* Botones */}
      <div className="space-y-4">
        {/* Botón de verificar */}
        <button
          onClick={handleVerificar}
          disabled={verificando}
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
          {verificando ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {t.verificando}
            </>
          ) : (
            <>
              <CheckCircle className="h-5 w-5" />
              {t.revisar}
            </>
          )}
        </button>

        {/* Reenviar */}
        <div>
          <p className="text-gray-500 text-sm mb-2">{t.noRecibiste}</p>
          <button
            onClick={handleReenviar}
            disabled={isPending}
            className={`
              inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            `}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.reenviando}
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                {t.reenviar}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Consejos */}
      <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-lg p-4 text-left">
        <p className="text-gray-300 font-medium mb-2">{t.consejos.titulo}</p>
        <ul className="text-gray-500 text-sm space-y-1">
          <li>• {t.consejos.spam}</li>
          <li>• {t.consejos.espera}</li>
          <li>• {t.consejos.correcto}</li>
        </ul>
      </div>

      {/* Cerrar sesión */}
      <button
        onClick={handleCerrarSesion}
        className="mt-6 inline-flex items-center gap-2 text-gray-500 hover:text-gray-400 transition-colors"
      >
        <LogOut className="h-4 w-4" />
        {t.cerrarSesion}
      </button>
    </div>
  );
}
