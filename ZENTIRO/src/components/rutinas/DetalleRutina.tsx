'use client';

/**
 * Vista de detalle de una rutina
 */

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui';
import { generarPdfRutina } from '@/lib/pdf/rutinaPdf';
import { normalizarPesosSeries } from '@/lib/rutinas/pesosSeries';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { Rutina, RutinaEjercicio, Ejercicio, NivelTipo, ObjetivoTipo } from '@/types/database.types';

interface DetalleRutinaProps {
  rutina: Rutina & {
    rutina_ejercicios: (RutinaEjercicio & {
      ejercicios: Ejercicio;
    })[];
  };
  onEliminar?: () => Promise<void>;
}

// rutinas.nivel / rutinas.objetivo son texto libre en la base (no hay un enum
// real de Postgres detrás, a diferencia de perfiles.objetivo) — la app nunca
// escribe otra cosa que estos valores, así que el cast al indexar es seguro.
const nivelColor: Record<NivelTipo, string> = {
  principiante: 'bg-green-500/20 text-green-400',
  intermedio: 'bg-yellow-500/20 text-yellow-400',
  avanzado: 'bg-red-500/20 text-red-400',
};

const objetivoEmoji: Record<ObjetivoTipo, string> = {
  perder_peso: '🔥',
  perder_grasa: '🥵',
  ganar_musculo: '💪',
  recomposicion: '🔄',
  mantener: '⚖️',
  resistencia: '🏃',
  flexibilidad: '🧘',
};

const TEXTOS = {
  es: {
    volver: 'Volver',
    generadaConIA: 'Generada con IA',
    entrenar: 'Entrenar',
    descargarPdf: 'Descargar PDF',
    nivel: {
      principiante: 'Principiante',
      intermedio: 'Intermedio',
      avanzado: 'Avanzado',
    } as Record<NivelTipo, string>,
    fases: {
      calentamiento: { label: 'Calentamiento', icono: '🔥' },
      principal: { label: 'Ejercicios principales', icono: '💪' },
      estiramiento: { label: 'Estiramiento', icono: '🧘' },
    },
    minutos: (n: number) => `${n} minutos`,
    seriesReps: (series: number, reps: number) => `${series} series × ${reps} reps`,
    descanso: 'Descanso',
    comoHacerlo: 'Cómo hacerlo',
    confirmarTitulo: '¿Eliminar rutina?',
    confirmarDesc: 'Esta acción no se puede deshacer. Se eliminarán todos los ejercicios de esta rutina.',
    cancelar: 'Cancelar',
    eliminando: 'Eliminando...',
    eliminar: 'Eliminar',
  },
  en: {
    volver: 'Back',
    generadaConIA: 'AI generated',
    entrenar: 'Train',
    descargarPdf: 'Download PDF',
    nivel: {
      principiante: 'Beginner',
      intermedio: 'Intermediate',
      avanzado: 'Advanced',
    } as Record<NivelTipo, string>,
    fases: {
      calentamiento: { label: 'Warm-up', icono: '🔥' },
      principal: { label: 'Main exercises', icono: '💪' },
      estiramiento: { label: 'Stretching', icono: '🧘' },
    },
    minutos: (n: number) => `${n} minutes`,
    seriesReps: (series: number, reps: number) => `${series} sets × ${reps} reps`,
    descanso: 'Rest',
    comoHacerlo: 'How to do it',
    confirmarTitulo: 'Delete routine?',
    confirmarDesc: 'This action cannot be undone. All exercises in this routine will be deleted.',
    cancelar: 'Cancel',
    eliminando: 'Deleting...',
    eliminar: 'Delete',
  },
};

export function DetalleRutina({ rutina, onEliminar }: DetalleRutinaProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [eliminando, setEliminando] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);

  // No hay columna de día en rutina_ejercicios: se muestra como una única lista ordenada,
  // agrupada por fase (calentamiento -> principal -> estiramiento)
  const ejerciciosOrdenados = [...rutina.rutina_ejercicios].sort((a, b) => a.orden - b.orden);

  const FASES_ORDEN: Array<{ clave: 'calentamiento' | 'principal' | 'estiramiento'; label: string; icono: string }> = [
    { clave: 'calentamiento', ...t.fases.calentamiento },
    { clave: 'principal', ...t.fases.principal },
    { clave: 'estiramiento', ...t.fases.estiramiento },
  ];

  const gruposPorFase = FASES_ORDEN.map((f) => ({
    ...f,
    ejercicios: ejerciciosOrdenados.filter((ej) => (ej.fase ?? 'principal') === f.clave),
  })).filter((g) => g.ejercicios.length > 0);

  const handleEliminar = async () => {
    if (!onEliminar) return;
    setEliminando(true);
    await onEliminar();
    router.push('/rutinas');
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.volver}
        </button>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {rutina.objetivo && (
                <span className="text-2xl">{objetivoEmoji[rutina.objetivo as ObjetivoTipo]}</span>
              )}
              {rutina.generada_por_ia && (
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
                  {t.generadaConIA}
                </span>
              )}
              {rutina.nivel && (
                <span className={`px-2 py-0.5 text-xs rounded-full ${nivelColor[rutina.nivel as NivelTipo] ?? ''}`}>
                  {t.nivel[rutina.nivel as NivelTipo] ?? rutina.nivel}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">{rutina.nombre}</h1>
            {rutina.descripcion && (
              <p className="text-gray-400 mt-1">{rutina.descripcion}</p>
            )}
          </div>

          <div className="flex gap-2">
            <Link
              href={`/entrenar?rutina=${rutina.id}`}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-medium rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t.entrenar}
            </Link>
            <button
              onClick={() => generarPdfRutina(rutina)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              title={t.descargarPdf}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
            <button
              onClick={() => setMostrarConfirmar(true)}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Ejercicios, agrupados por fase */}
      <div className="space-y-6">
        {gruposPorFase.map((grupo) => (
          <Card key={grupo.clave}>
            <h2 className="text-lg font-semibold text-white mb-4">
              {grupo.icono} {grupo.label}
              <span className="text-gray-500 font-normal ml-2">
                ({grupo.ejercicios.length})
              </span>
            </h2>

            <div className="space-y-3">
              {grupo.ejercicios.map((ej) => {
                const pesosSeries = normalizarPesosSeries(ej.pesos_series);
                return (
                <div key={ej.id} className="bg-gray-800/50 rounded-lg p-3">
                  <div className="flex items-center gap-4">
                    {/* Imagen placeholder o del ejercicio */}
                    <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gray-700 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                      {ej.ejercicios.url_imagen ? (
                        <img
                          src={ej.ejercicios.url_imagen}
                          alt={ej.ejercicios.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      )}
                    </div>

                    {/* Info del ejercicio */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-white">{ej.ejercicios.nombre}</h3>
                      <p className="text-sm text-gray-400">
                        {ej.ejercicios.grupo_muscular === 'cardio' ? (
                          t.minutos(ej.repeticiones)
                        ) : (
                          <>
                            {t.seriesReps(ej.series, ej.repeticiones)}
                            {pesosSeries.length === 0 && ej.peso_sugerido_kg && ` • ${ej.peso_sugerido_kg}kg`}
                          </>
                        )}
                      </p>
                      {/* Progresión de peso por serie */}
                      {pesosSeries.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 mt-1.5">
                          {pesosSeries.map((peso, i) => (
                            <span key={i} className="flex items-center gap-1">
                              <span className="text-xs px-1.5 py-0.5 bg-gray-700 rounded text-gray-300 tabular-nums">
                                S{i + 1}: {peso}kg
                              </span>
                              {i < pesosSeries.length - 1 && (
                                <span className="text-gray-600 text-xs">→</span>
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Descanso */}
                    {ej.ejercicios.grupo_muscular !== 'cardio' && (
                      <div className="text-right shrink-0">
                        <p className="text-sm text-gray-500">{t.descanso}</p>
                        <p className="text-white font-medium">{ej.descanso_segundos}s</p>
                      </div>
                    )}
                  </div>

                  {/* Cómo ejecutarlo: especialmente útil cuando no hay imagen.
                      Prioriza la copia guardada en esta rutina (rutina_ejercicios.instrucciones);
                      si una rutina vieja no la tiene, usa la del catálogo como respaldo. */}
                  {(ej.instrucciones ?? ej.ejercicios.instrucciones) && (
                    <details className="group mt-3 pt-3 border-t border-gray-700/60">
                      <summary className="flex items-center gap-1.5 cursor-pointer select-none list-none text-sm text-emerald-400 hover:text-emerald-300 [&::-webkit-details-marker]:hidden">
                        <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        {t.comoHacerlo}
                      </summary>
                      <p className="text-sm text-gray-300 leading-relaxed mt-2 pl-6">
                        {ej.instrucciones ?? ej.ejercicios.instrucciones}
                      </p>
                    </details>
                  )}
                </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      {/* Modal de confirmación */}
      {mostrarConfirmar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-sm w-full">
            <h3 className="text-lg font-semibold text-white mb-2">{t.confirmarTitulo}</h3>
            <p className="text-gray-400 text-sm mb-6">
              {t.confirmarDesc}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMostrarConfirmar(false)}
                className="flex-1 py-2 px-4 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                {t.cancelar}
              </button>
              <button
                onClick={handleEliminar}
                disabled={eliminando}
                className="flex-1 py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {eliminando ? t.eliminando : t.eliminar}
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
