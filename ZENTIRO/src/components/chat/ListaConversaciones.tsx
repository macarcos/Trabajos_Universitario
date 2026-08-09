'use client';

/**
 * Lista de conversaciones del usuario
 */

import { formatDistanceToNow } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { useIdioma } from '@/contexts/IdiomaContext';

const TEXTOS = {
  es: {
    sinConversaciones: 'No tienes conversaciones',
    dateLocale: es,
  },
  en: {
    sinConversaciones: "You don't have any conversations",
    dateLocale: enUS,
  },
};

interface Conversacion {
  id: string;
  ultimoMensaje: string | null;
  ultimoMensajeEn: string | null;
  otroUsuario: {
    id: string;
    nombre: string;
    avatar?: string | null;
  };
}

interface ListaConversacionesProps {
  conversaciones: Conversacion[];
  conversacionActiva?: string;
  onSeleccionar: (id: string) => void;
}

export function ListaConversaciones({
  conversaciones,
  conversacionActiva,
  onSeleccionar,
}: ListaConversacionesProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];

  if (conversaciones.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
        </svg>
        <p className="text-sm">{t.sinConversaciones}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-800">
      {conversaciones.map((conv) => {
        const iniciales = conv.otroUsuario.nombre
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);

        const tiempoRelativo = conv.ultimoMensajeEn
          ? formatDistanceToNow(new Date(conv.ultimoMensajeEn), { addSuffix: true, locale: t.dateLocale })
          : null;

        const activa = conv.id === conversacionActiva;

        return (
          <button
            key={conv.id}
            onClick={() => onSeleccionar(conv.id)}
            className={`w-full p-4 flex items-center gap-3 text-left transition-colors ${
              activa
                ? 'bg-emerald-500/10 border-l-2 border-emerald-500'
                : 'hover:bg-gray-800/50'
            }`}
          >
            {/* Avatar */}
            {conv.otroUsuario.avatar ? (
              <img
                src={conv.otroUsuario.avatar}
                alt=""
                className="w-12 h-12 rounded-full flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-gray-300 flex-shrink-0">
                {iniciales}
              </div>
            )}

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-white truncate">
                  {conv.otroUsuario.nombre}
                </p>
                {tiempoRelativo && (
                  <span className="text-xs text-gray-500 flex-shrink-0">
                    {tiempoRelativo}
                  </span>
                )}
              </div>
              {conv.ultimoMensaje && (
                <p className="text-sm text-gray-400 truncate mt-1">
                  {conv.ultimoMensaje}
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
