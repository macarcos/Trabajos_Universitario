'use client';

/**
 * Input para enviar mensajes con soporte de adjuntos (imagen, video, documento)
 */

import { useState, useRef, useCallback } from 'react';
import { CapturaCamara } from './CapturaCamara';
import { useIdioma } from '@/contexts/IdiomaContext';

export interface ArchivoSeleccionado {
  tipo: 'imagen' | 'video' | 'documento';
  archivo: File;
  preview: string | null;
}

interface InputMensajeProps {
  onEnviar: (contenido: string, archivo?: ArchivoSeleccionado) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
}

const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const TIPOS_VIDEO = ['video/mp4', 'video/webm', 'video/quicktime'];
const TIPOS_DOCUMENTO = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
];

const MAX_IMAGEN = 5 * 1024 * 1024;
const MAX_VIDEO = 25 * 1024 * 1024;
const MAX_DOCUMENTO = 6 * 1024 * 1024;

function formatearTamano(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const TEXTOS = {
  es: {
    placeholderDefault: 'Escribe un mensaje...',
    fotoPesa: (tamano: string) => `La foto pesa ${tamano}. Máximo 5 MB.`,
    videoPesaCapturado: (tamano: string) => `El video pesa ${tamano}. Máximo 25 MB.`,
    imagenPesa: (tamano: string) => `La imagen pesa ${tamano}. Máximo 5 MB.`,
    videoPesa: (tamano: string) => `El video pesa ${tamano}. Máximo 25 MB (unos 15-30 segundos).`,
    documentoPesa: (tamano: string) => `El documento pesa ${tamano}. Máximo 6 MB.`,
    tipoNoSoportado: 'Tipo de archivo no soportado. Usa imágenes, PDF/Word/Excel o videos (MP4, WebM, MOV).',
    errorEnviar: 'Error al enviar mensaje',
    preview: 'Preview',
    adjuntar: 'Adjuntar imagen, video o documento',
    tomarFotoOVideo: 'Tomar foto o grabar video corto',
    hint: 'Enter para enviar, Shift+Enter para nueva línea. Arrastra o pega imágenes, videos o documentos.',
  },
  en: {
    placeholderDefault: 'Type a message...',
    fotoPesa: (tamano: string) => `The photo is ${tamano}. Maximum 5 MB.`,
    videoPesaCapturado: (tamano: string) => `The video is ${tamano}. Maximum 25 MB.`,
    imagenPesa: (tamano: string) => `The image is ${tamano}. Maximum 5 MB.`,
    videoPesa: (tamano: string) => `The video is ${tamano}. Maximum 25 MB (about 15-30 seconds).`,
    documentoPesa: (tamano: string) => `The document is ${tamano}. Maximum 6 MB.`,
    tipoNoSoportado: 'Unsupported file type. Use images, PDF/Word/Excel, or videos (MP4, WebM, MOV).',
    errorEnviar: 'Error sending message',
    preview: 'Preview',
    adjuntar: 'Attach image, video, or document',
    tomarFotoOVideo: 'Take a photo or record a short video',
    hint: 'Enter to send, Shift+Enter for a new line. Drag or paste images, videos, or documents.',
  },
};

export function InputMensaje({ onEnviar, disabled, placeholder }: InputMensajeProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const placeholderEfectivo = placeholder ?? t.placeholderDefault;
  const [texto, setTexto] = useState('');
  const [archivo, setArchivo] = useState<ArchivoSeleccionado | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mostrarCamara, setMostrarCamara] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCapturado = useCallback((capturado: ArchivoSeleccionado) => {
    setMostrarCamara(false);
    setError(null);

    const limite = capturado.tipo === 'imagen' ? MAX_IMAGEN : MAX_VIDEO;
    if (capturado.archivo.size > limite) {
      if (capturado.preview) URL.revokeObjectURL(capturado.preview);
      setError(
        capturado.tipo === 'imagen'
          ? t.fotoPesa(formatearTamano(capturado.archivo.size))
          : t.videoPesaCapturado(formatearTamano(capturado.archivo.size))
      );
      return;
    }

    setArchivo(capturado);
  }, [t]);

  const handleArchivo = useCallback((archivoElegido: File) => {
    setError(null);

    if (TIPOS_IMAGEN.includes(archivoElegido.type)) {
      if (archivoElegido.size > MAX_IMAGEN) {
        setError(t.imagenPesa(formatearTamano(archivoElegido.size)));
        return;
      }
      setArchivo({ tipo: 'imagen', archivo: archivoElegido, preview: URL.createObjectURL(archivoElegido) });
      return;
    }

    if (TIPOS_VIDEO.includes(archivoElegido.type)) {
      if (archivoElegido.size > MAX_VIDEO) {
        setError(t.videoPesa(formatearTamano(archivoElegido.size)));
        return;
      }
      setArchivo({ tipo: 'video', archivo: archivoElegido, preview: URL.createObjectURL(archivoElegido) });
      return;
    }

    if (TIPOS_DOCUMENTO.includes(archivoElegido.type)) {
      if (archivoElegido.size > MAX_DOCUMENTO) {
        setError(t.documentoPesa(formatearTamano(archivoElegido.size)));
        return;
      }
      setArchivo({ tipo: 'documento', archivo: archivoElegido, preview: null });
      return;
    }

    setError(t.tipoNoSoportado);
  }, [t]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const archivoPegado = item.getAsFile();
        if (archivoPegado) {
          handleArchivo(archivoPegado);
          e.preventDefault();
        }
        break;
      }
    }
  }, [handleArchivo]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const archivoSoltado = e.dataTransfer.files[0];
    if (archivoSoltado) {
      handleArchivo(archivoSoltado);
    }
  }, [handleArchivo]);

  const quitarArchivo = useCallback(() => {
    if (archivo?.preview) {
      URL.revokeObjectURL(archivo.preview);
    }
    setArchivo(null);
  }, [archivo]);

  const handleEnviar = async () => {
    if (enviando || (!texto.trim() && !archivo)) return;

    setEnviando(true);
    setError(null);

    try {
      await onEnviar(texto.trim(), archivo || undefined);
      setTexto('');
      quitarArchivo();
      textareaRef.current?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errorEnviar);
    } finally {
      setEnviando(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTexto(e.target.value);
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  return (
    <div
      className="border-t border-gray-800 bg-gray-900 p-4"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      {/* Error */}
      {error && (
        <div className="mb-3 p-2 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Preview del adjunto, con su peso estimado */}
      {archivo && (
        <div className="mb-3 flex items-center gap-3 bg-gray-800 rounded-lg p-2 pr-3 w-fit max-w-full">
          {archivo.tipo === 'imagen' && archivo.preview && (
            <img src={archivo.preview} alt={t.preview} className="h-16 w-16 rounded object-cover shrink-0" />
          )}
          {archivo.tipo === 'video' && archivo.preview && (
            <video src={archivo.preview} className="h-16 w-16 rounded object-cover shrink-0" />
          )}
          {archivo.tipo === 'documento' && (
            <div className="h-16 w-16 rounded bg-gray-700 flex items-center justify-center shrink-0">
              <svg className="w-7 h-7 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm text-white truncate max-w-[220px]">{archivo.archivo.name}</p>
            <p className="text-xs text-gray-400">{formatearTamano(archivo.archivo.size)}</p>
          </div>
          <button onClick={quitarArchivo} className="p-1 text-gray-400 hover:text-white shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Input */}
      <div className="flex items-end gap-3">
        {/* Botón adjuntar */}
        <button
          onClick={() => inputRef.current?.click()}
          disabled={disabled || enviando}
          className="p-2 text-gray-400 hover:text-white disabled:opacity-50"
          title={t.adjuntar}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
          onChange={(e) => e.target.files?.[0] && handleArchivo(e.target.files[0])}
          className="hidden"
        />

        {/* Botón cámara (foto o video corto, sin depender de ningún servicio pago) */}
        <button
          onClick={() => setMostrarCamara(true)}
          disabled={disabled || enviando}
          className="p-2 text-gray-400 hover:text-white disabled:opacity-50"
          title={t.tomarFotoOVideo}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>

        {/* Textarea */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={texto}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            disabled={disabled || enviando}
            placeholder={placeholderEfectivo}
            rows={1}
            className="w-full px-4 py-3 bg-gray-800 rounded-xl text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
            style={{ maxHeight: '120px' }}
          />
        </div>

        {/* Botón enviar */}
        <button
          onClick={handleEnviar}
          disabled={disabled || enviando || (!texto.trim() && !archivo)}
          className="p-3 bg-emerald-500 text-black rounded-xl hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {enviando ? (
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          )}
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-2">
        {t.hint}
      </p>

      {mostrarCamara && (
        <CapturaCamara onCapturar={handleCapturado} onCerrar={() => setMostrarCamara(false)} />
      )}
    </div>
  );
}
