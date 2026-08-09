'use client';

/**
 * Componente de mensaje individual en el chat (texto, imagen, video o documento)
 */

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { useIdioma } from '@/contexts/IdiomaContext';

function formatearTamano(bytes: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const TEXTOS = {
  es: {
    dateLocale: es,
    imagenCompartida: 'Imagen compartida',
    documento: 'Documento',
    eliminarMensaje: 'Eliminar mensaje',
    imagenExpandida: 'Imagen expandida',
  },
  en: {
    dateLocale: enUS,
    imagenCompartida: 'Shared image',
    documento: 'Document',
    eliminarMensaje: 'Delete message',
    imagenExpandida: 'Expanded image',
  },
};

interface MensajeChatProps {
  id: string;
  contenido: string;
  tipo: 'texto' | 'imagen' | 'video' | 'documento';
  mediaUrl?: string | null;
  mediaNombre?: string | null;
  mediaTamanoBytes?: number | null;
  esPropio: boolean;
  creadoEn: string;
  otroUsuarioNombre: string;
  otroUsuarioAvatar?: string | null;
  onEliminar?: (id: string) => void;
}

export function MensajeChat({
  id,
  contenido,
  tipo,
  mediaUrl,
  mediaNombre,
  mediaTamanoBytes,
  esPropio,
  creadoEn,
  otroUsuarioNombre,
  otroUsuarioAvatar,
  onEliminar,
}: MensajeChatProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [mostrarOpciones, setMostrarOpciones] = useState(false);
  const [imagenExpandida, setImagenExpandida] = useState(false);

  const tiempoRelativo = formatDistanceToNow(new Date(creadoEn), {
    addSuffix: true,
    locale: t.dateLocale,
  });

  const iniciales = otroUsuarioNombre
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <div
        className={`flex gap-3 group ${esPropio ? 'flex-row-reverse' : ''}`}
        onMouseEnter={() => setMostrarOpciones(true)}
        onMouseLeave={() => setMostrarOpciones(false)}
      >
        {/* Avatar */}
        {!esPropio && (
          <div className="flex-shrink-0">
            {otroUsuarioAvatar ? (
              <img src={otroUsuarioAvatar} alt="" className="w-8 h-8 rounded-full" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">
                {iniciales}
              </div>
            )}
          </div>
        )}

        {/* Contenido */}
        <div className={`max-w-[70%] ${esPropio ? 'items-end' : 'items-start'}`}>
          <div
            className={`rounded-2xl px-4 py-2 ${
              esPropio
                ? 'bg-emerald-500 text-black rounded-br-md'
                : 'bg-gray-800 text-white rounded-bl-md'
            }`}
          >
            {/* Imagen: miniatura acotada, clic para ver a tamaño completo */}
            {tipo === 'imagen' && mediaUrl && (
              <div className="mb-1">
                <img
                  src={mediaUrl}
                  alt={t.imagenCompartida}
                  className="max-w-[260px] max-h-[260px] w-auto h-auto object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => setImagenExpandida(true)}
                />
              </div>
            )}

            {/* Video */}
            {tipo === 'video' && mediaUrl && (
              <div className="mb-1">
                <video
                  src={mediaUrl}
                  controls
                  className="max-w-[260px] max-h-[260px] w-auto h-auto rounded-lg"
                  preload="metadata"
                />
              </div>
            )}

            {/* Documento */}
            {tipo === 'documento' && mediaUrl && (
              <a
                href={mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 mb-1 p-2 rounded-lg ${esPropio ? 'bg-black/10' : 'bg-gray-700'}`}
              >
                <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <div className="min-w-0">
                  <p className="text-sm truncate max-w-[180px]">{mediaNombre || t.documento}</p>
                  {mediaTamanoBytes && (
                    <p className={`text-xs ${esPropio ? 'text-black/60' : 'text-gray-400'}`}>
                      {formatearTamano(mediaTamanoBytes)}
                    </p>
                  )}
                </div>
              </a>
            )}

            {/* Texto */}
            {contenido && (
              <p className="text-sm whitespace-pre-wrap break-words">{contenido}</p>
            )}
          </div>

          {/* Tiempo */}
          <p className={`text-xs text-gray-500 mt-1 ${esPropio ? 'text-right' : ''}`}>
            {tiempoRelativo}
          </p>
        </div>

        {/* Opciones */}
        {esPropio && mostrarOpciones && onEliminar && (
          <button
            onClick={() => onEliminar(id)}
            className="self-center p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
            title={t.eliminarMensaje}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>

      {/* Modal imagen expandida */}
      {imagenExpandida && mediaUrl && tipo === 'imagen' && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setImagenExpandida(false)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300"
            onClick={() => setImagenExpandida(false)}
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={mediaUrl}
            alt={t.imagenExpandida}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
