'use client';

/**
 * Captura de foto o video corto desde la cámara del dispositivo.
 * Usa únicamente APIs del navegador (getUserMedia + MediaRecorder) — no
 * depende de ningún servicio externo, así que no tiene costo de servidor.
 * El video se limita a DURACION_MAXIMA_SEG para mantener el archivo chico.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import type { ArchivoSeleccionado } from './InputMensaje';
import { useIdioma } from '@/contexts/IdiomaContext';

const DURACION_MAXIMA_SEG = 15;

interface CapturaCamaraProps {
  onCapturar: (archivo: ArchivoSeleccionado) => void;
  onCerrar: () => void;
}

const TEXTOS = {
  es: {
    errorCamara: 'No se pudo acceder a la cámara. Revisá los permisos del navegador.',
    tomarFoto: 'Tomar foto',
    grabarVideo: (seg: number) => `Grabar video (máx. ${seg}s)`,
    detenerGrabacion: 'Detener grabación',
    foto: 'Foto',
    video: (seg: number) => `Video (${seg}s)`,
    detener: 'Detener',
  },
  en: {
    errorCamara: 'Could not access the camera. Check your browser permissions.',
    tomarFoto: 'Take photo',
    grabarVideo: (seg: number) => `Record video (max. ${seg}s)`,
    detenerGrabacion: 'Stop recording',
    foto: 'Photo',
    video: (seg: number) => `Video (${seg}s)`,
    detener: 'Stop',
  },
};

function elegirMimeTypeSoportado(): string {
  const candidatos = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  for (const candidato of candidatos) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(candidato)) {
      return candidato;
    }
  }
  return 'video/webm';
}

export function CapturaCamara({ onCapturar, onCerrar }: CapturaCamaraProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [listo, setListo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [grabando, setGrabando] = useState(false);
  const [segundosRestantes, setSegundosRestantes] = useState(DURACION_MAXIMA_SEG);

  useEffect(() => {
    let cancelado = false;

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' }, audio: true })
      .then((stream) => {
        if (cancelado) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setListo(true);
      })
      .catch(() => {
        setError(t.errorCamara);
      });

    return () => {
      cancelado = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [t]);

  const detenerTimers = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const tomarFoto = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const archivo = new File([blob], `foto-${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapturar({ tipo: 'imagen', archivo, preview: URL.createObjectURL(archivo) });
      },
      'image/jpeg',
      0.9
    );
  }, [onCapturar]);

  const detenerGrabacion = useCallback(() => {
    detenerTimers();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }, []);

  const iniciarGrabacion = useCallback(() => {
    if (!streamRef.current) return;

    const mimeType = elegirMimeTypeSoportado();
    const recorder = new MediaRecorder(streamRef.current, { mimeType });
    chunksRef.current = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const archivo = new File([blob], `video-${Date.now()}.${extension}`, { type: mimeType.split(';')[0] });
      onCapturar({ tipo: 'video', archivo, preview: URL.createObjectURL(archivo) });
      setGrabando(false);
    };

    recorderRef.current = recorder;
    recorder.start();
    setGrabando(true);
    setSegundosRestantes(DURACION_MAXIMA_SEG);

    intervalRef.current = setInterval(() => {
      setSegundosRestantes((s) => Math.max(0, s - 1));
    }, 1000);

    timeoutRef.current = setTimeout(() => {
      detenerGrabacion();
    }, DURACION_MAXIMA_SEG * 1000);
  }, [onCapturar, detenerGrabacion]);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Preview de cámara */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {error ? (
          <div className="text-center text-gray-400 p-6">
            <p>{error}</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="max-w-full max-h-full object-contain scale-x-[-1]"
          />
        )}

        {grabando && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white text-sm tabular-nums">0:{String(segundosRestantes).padStart(2, '0')}</span>
          </div>
        )}

        <button
          onClick={onCerrar}
          className="absolute top-4 right-4 p-2 bg-black/60 rounded-full text-white hover:bg-black/80"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Controles */}
      {listo && !error && (
        <div className="shrink-0 bg-black py-6 flex items-center justify-center gap-8">
          {!grabando ? (
            <>
              <button
                onClick={tomarFoto}
                className="flex flex-col items-center gap-1.5 text-white"
                title={t.tomarFoto}
              >
                <span className="w-16 h-16 rounded-full border-4 border-white bg-white/20" />
                <span className="text-xs text-gray-300">{t.foto}</span>
              </button>
              <button
                onClick={iniciarGrabacion}
                className="flex flex-col items-center gap-1.5 text-white"
                title={t.grabarVideo(DURACION_MAXIMA_SEG)}
              >
                <span className="w-16 h-16 rounded-full border-4 border-red-500 bg-red-500/30 flex items-center justify-center">
                  <span className="w-6 h-6 rounded-full bg-red-500" />
                </span>
                <span className="text-xs text-gray-300">{t.video(DURACION_MAXIMA_SEG)}</span>
              </button>
            </>
          ) : (
            <button
              onClick={detenerGrabacion}
              className="flex flex-col items-center gap-1.5 text-white"
              title={t.detenerGrabacion}
            >
              <span className="w-16 h-16 rounded-full border-4 border-red-500 flex items-center justify-center">
                <span className="w-6 h-6 rounded-sm bg-red-500" />
              </span>
              <span className="text-xs text-gray-300">{t.detener}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
