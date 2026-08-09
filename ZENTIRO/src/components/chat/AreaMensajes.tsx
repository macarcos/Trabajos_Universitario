'use client';

/**
 * Área de mensajes con scroll automático (chat 1 a 1, solo texto)
 */

import { useEffect, useRef } from 'react';
import { MensajeChat } from './MensajeChat';
import { useIdioma } from '@/contexts/IdiomaContext';

const TEXTOS = {
  es: {
    sinMensajes: 'No hay mensajes aún',
    enviaElPrimero: 'Envía el primer mensaje',
    locale: 'es-ES',
  },
  en: {
    sinMensajes: 'No messages yet',
    enviaElPrimero: 'Send the first message',
    locale: 'en-US',
  },
};

interface Mensaje {
  id: string;
  contenido: string;
  tipo: 'texto' | 'imagen' | 'video' | 'documento';
  mediaUrl?: string | null;
  mediaNombre?: string | null;
  mediaTamanoBytes?: number | null;
  esPropio: boolean;
  creadoEn: string;
}

interface AreaMensajesProps {
  mensajes: Mensaje[];
  otroUsuarioNombre: string;
  otroUsuarioAvatar?: string | null;
  onEliminar?: (id: string) => void;
  cargando?: boolean;
}

export function AreaMensajes({
  mensajes,
  otroUsuarioNombre,
  otroUsuarioAvatar,
  onEliminar,
  cargando,
}: AreaMensajesProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevLengthRef = useRef(mensajes.length);

  // Scroll al fondo cuando llegan nuevos mensajes
  useEffect(() => {
    if (mensajes.length > prevLengthRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevLengthRef.current = mensajes.length;
  }, [mensajes.length]);

  // Scroll inicial
  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, []);

  // Agrupar mensajes por fecha
  const mensajesAgrupados = mensajes.reduce<{ fecha: string; mensajes: Mensaje[] }[]>((acc, mensaje) => {
    const fecha = new Date(mensaje.creadoEn).toLocaleDateString(t.locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });

    const grupo = acc.find(g => g.fecha === fecha);
    if (grupo) {
      grupo.mensajes.push(mensaje);
    } else {
      acc.push({ fecha, mensajes: [mensaje] });
    }

    return acc;
  }, []);

  if (mensajes.length === 0 && !cargando) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <p>{t.sinMensajes}</p>
          <p className="text-sm mt-1">{t.enviaElPrimero}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {cargando && (
        <div className="flex justify-center py-4">
          <svg className="w-6 h-6 animate-spin text-emerald-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      )}

      {/* Mensajes agrupados por fecha */}
      {mensajesAgrupados.map((grupo) => (
        <div key={grupo.fecha}>
          {/* Separador de fecha */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-gray-800" />
            <span className="text-xs text-gray-500 capitalize">{grupo.fecha}</span>
            <div className="flex-1 h-px bg-gray-800" />
          </div>

          {/* Mensajes del día */}
          <div className="space-y-3">
            {grupo.mensajes.map((mensaje) => (
              <MensajeChat
                key={mensaje.id}
                {...mensaje}
                otroUsuarioNombre={otroUsuarioNombre}
                otroUsuarioAvatar={otroUsuarioAvatar}
                onEliminar={onEliminar}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Ancla para scroll */}
      <div ref={bottomRef} />
    </div>
  );
}
