'use client';

/**
 * Botón para iniciar una conversación con otro usuario
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { obtenerOCrearConversacionAction } from '@/app/actions/chat';
import { useIdioma } from '@/contexts/IdiomaContext';

interface BotonIniciarChatProps {
  usuarioId: string;
  nombreUsuario?: string;
  variante?: 'primario' | 'secundario' | 'icono';
  className?: string;
}

const TEXTOS = {
  es: {
    usuarioFallback: 'usuario',
    chatCon: (nombre: string) => `Chat con ${nombre}`,
    enviarMensaje: 'Enviar mensaje',
  },
  en: {
    usuarioFallback: 'user',
    chatCon: (nombre: string) => `Chat with ${nombre}`,
    enviarMensaje: 'Send message',
  },
};

export function BotonIniciarChat({
  usuarioId,
  nombreUsuario,
  variante = 'secundario',
  className = '',
}: BotonIniciarChatProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [cargando, setCargando] = useState(false);

  const handleClick = async () => {
    setCargando(true);
    try {
      const resultado = await obtenerOCrearConversacionAction(usuarioId);
      if (resultado.conversacionId) {
        router.push(`/chat?conv=${resultado.conversacionId}`);
      }
    } catch (error) {
      console.error('Error iniciando chat:', error);
    } finally {
      setCargando(false);
    }
  };

  const estilos = {
    primario: 'bg-emerald-500 text-black font-medium hover:bg-emerald-600',
    secundario: 'bg-gray-800 text-white hover:bg-gray-700',
    icono: 'p-2 text-gray-400 hover:text-emerald-400 hover:bg-gray-800',
  };

  if (variante === 'icono') {
    return (
      <button
        onClick={handleClick}
        disabled={cargando}
        className={`rounded-lg transition-colors disabled:opacity-50 ${estilos[variante]} ${className}`}
        title={t.chatCon(nombreUsuario || t.usuarioFallback)}
      >
        {cargando ? (
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={cargando}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${estilos[variante]} ${className}`}
    >
      {cargando ? (
        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      )}
      <span>{t.enviarMensaje}</span>
    </button>
  );
}
