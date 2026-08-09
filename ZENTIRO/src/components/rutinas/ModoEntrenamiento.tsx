'use client';

/**
 * Modo entrenamiento - temporizador y registro serie por serie
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui';
import { registrarSerieAction } from '@/app/actions/entrenamiento';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { Ejercicio } from '@/types/database.types';

const TEXTOS = {
  es: {
    sinEjercicios: 'No hay ejercicios en esta rutina',
    volverRutinas: 'Volver a mis rutinas',
    ejercicios: (n: number) => `${n} ejercicio${n === 1 ? '' : 's'}`,
    comenzar: 'Comenzar',
    descanso: 'Descanso',
    saltarDescanso: 'Saltar descanso',
    proximaSerie: 'Próxima serie',
    serieDe: (a: number, b: number) => `Serie ${a} de ${b}`,
    tiempoTotal: 'Tiempo total',
    progreso: 'Progreso',
    errorGuardado: 'No se pudo guardar el registro de esta serie, pero podés seguir entrenando.',
    ejercicioDe: (a: number, b: number) => `Ejercicio ${a} de ${b}`,
    comoHacerlo: 'Cómo hacerlo',
    serieActual: 'Serie actual',
    minutos: 'Minutos',
    repeticiones: 'Repeticiones',
    peso: 'Peso (kg)',
    completarSerie: 'Completar serie',
    siguienteEjercicio: 'Siguiente ejercicio',
    finalizarEntrenamiento: 'Finalizar entrenamiento',
  },
  en: {
    sinEjercicios: 'This routine has no exercises',
    volverRutinas: 'Back to my routines',
    ejercicios: (n: number) => `${n} exercise${n === 1 ? '' : 's'}`,
    comenzar: 'Start',
    descanso: 'Rest',
    saltarDescanso: 'Skip rest',
    proximaSerie: 'Next set',
    serieDe: (a: number, b: number) => `Set ${a} of ${b}`,
    tiempoTotal: 'Total time',
    progreso: 'Progress',
    errorGuardado: "Couldn't save this set's record, but you can keep training.",
    ejercicioDe: (a: number, b: number) => `Exercise ${a} of ${b}`,
    comoHacerlo: 'How to do it',
    serieActual: 'Current set',
    minutos: 'Minutes',
    repeticiones: 'Reps',
    peso: 'Weight (kg)',
    completarSerie: 'Complete set',
    siguienteEjercicio: 'Next exercise',
    finalizarEntrenamiento: 'Finish workout',
  },
};

interface EjercicioConDetalle {
  id: string;
  orden: number;
  series: number;
  repeticiones: number;
  peso_sugerido_kg: number | null;
  descanso_segundos: number;
  fase: 'calentamiento' | 'principal' | 'estiramiento';
  pesos_series: number[] | null;
  instrucciones: string | null;
  ejercicios: Ejercicio;
}

interface ModoEntrenamientoProps {
  rutinaId: string;
  rutinaNombre: string;
  ejercicios: EjercicioConDetalle[];
  onFinalizar?: () => void;
}

interface SerieCompletada {
  ejercicioId: string;
  serie: number;
  repeticiones: number;
  peso: number | null;
  completada: boolean;
}

function ImagenEjercicio({
  url,
  nombre,
  className,
  iconoClassName,
}: {
  url: string | null;
  nombre: string;
  className: string;
  iconoClassName: string;
}) {
  return (
    <div className={`bg-gray-800 flex items-center justify-center shrink-0 overflow-hidden ${className}`}>
      {url ? (
        <img src={url} alt={nombre} className="w-full h-full object-cover" />
      ) : (
        <svg className={`text-gray-600 ${iconoClassName}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )}
    </div>
  );
}

export function ModoEntrenamiento({ rutinaId, rutinaNombre, ejercicios, onFinalizar }: ModoEntrenamientoProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [ejercicioActualIndex, setEjercicioActualIndex] = useState(0);
  const [serieActual, setSerieActual] = useState(1);
  const [descansoActivo, setDescansoActivo] = useState(false);
  const [tiempoDescanso, setTiempoDescanso] = useState(0);
  // Se acumula (setSeriesCompletadas más abajo) pero todavía no se muestra
  // ni persiste en ningún lado: no hace falta leer el valor acá todavía.
  const [, setSeriesCompletadas] = useState<SerieCompletada[]>([]);
  const [tiempoTotal, setTiempoTotal] = useState(0);
  const [entrenamientoIniciado, setEntrenamientoIniciado] = useState(false);
  const [pesoActual, setPesoActual] = useState<number | null>(null);
  const [repsActuales, setRepsActuales] = useState<number>(0);
  const [errorGuardado, setErrorGuardado] = useState(false);

  const ejercicioActual = ejercicios[ejercicioActualIndex];
  const esCardio = ejercicioActual?.ejercicios.grupo_muscular === 'cardio';
  const progreso = ejercicios.length > 0
    ? Math.round((ejercicioActualIndex / ejercicios.length) * 100)
    : 0;

  // Timer de descanso
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (descansoActivo && tiempoDescanso > 0) {
      interval = setInterval(() => {
        setTiempoDescanso((prev) => {
          if (prev <= 1) {
            setDescansoActivo(false);
            // Vibrar o notificar
            if ('vibrate' in navigator) {
              navigator.vibrate([200, 100, 200]);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [descansoActivo, tiempoDescanso]);

  // Timer total
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (entrenamientoIniciado) {
      interval = setInterval(() => {
        setTiempoTotal((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [entrenamientoIniciado]);

  // Inicializar valores de cada serie: si hay progresión de peso por serie
  // (pesos_series), usar el peso correspondiente a la serie actual; si no, el
  // peso de referencia único del ejercicio. Se recalcula en cada nueva serie.
  useEffect(() => {
    if (ejercicioActual) {
      const pesoDeLaSerie = ejercicioActual.pesos_series?.[serieActual - 1] ?? ejercicioActual.peso_sugerido_kg ?? null;
      setPesoActual(pesoDeLaSerie);
      setRepsActuales(ejercicioActual.repeticiones || 10);
    }
  }, [ejercicioActual, serieActual]);

  const formatearTiempo = (segundos: number) => {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const iniciarEntrenamiento = () => {
    setEntrenamientoIniciado(true);
  };

  const completarSerie = useCallback(() => {
    if (!ejercicioActual) return;

    // Registrar serie completada (estado local, para el resumen en pantalla)
    setSeriesCompletadas((prev) => [
      ...prev,
      {
        ejercicioId: ejercicioActual.id,
        serie: serieActual,
        repeticiones: repsActuales,
        peso: pesoActual,
        completada: true,
      },
    ]);

    // Guardar el registro real en la base de datos (no bloquea la UI)
    registrarSerieAction({
      idRutina: rutinaId,
      idEjercicio: ejercicioActual.ejercicios.id,
      numeroSerie: serieActual,
      repeticionesHechas: repsActuales,
      pesoUsadoKg: pesoActual,
    })
      .then((resultado) => {
        if (resultado.error) {
          setErrorGuardado(true);
          setTimeout(() => setErrorGuardado(false), 5000);
        }
      })
      .catch(() => {
        setErrorGuardado(true);
        setTimeout(() => setErrorGuardado(false), 5000);
      });

    // Si hay más series, iniciar descanso
    if (serieActual < ejercicioActual.series) {
      setSerieActual((prev) => prev + 1);
      setTiempoDescanso(ejercicioActual.descanso_segundos);
      setDescansoActivo(true);
    } else {
      // Pasar al siguiente ejercicio
      if (ejercicioActualIndex < ejercicios.length - 1) {
        setEjercicioActualIndex((prev) => prev + 1);
        setSerieActual(1);
      } else {
        // Finalizar entrenamiento
        finalizarEntrenamiento();
      }
    }
  }, [ejercicioActual, serieActual, repsActuales, pesoActual, ejercicioActualIndex, ejercicios.length, rutinaId]);

  const saltarDescanso = () => {
    setDescansoActivo(false);
    setTiempoDescanso(0);
  };

  const finalizarEntrenamiento = () => {
    setEntrenamientoIniciado(false);
    onFinalizar?.();
  };

  if (!ejercicioActual) {
    return (
      <Card className="text-center py-12">
        <p className="text-gray-400">{t.sinEjercicios}</p>
        <button
          onClick={() => router.push('/rutinas')}
          className="mt-4 text-emerald-400 hover:text-emerald-300"
        >
          {t.volverRutinas}
        </button>
      </Card>
    );
  }

  // Pantalla de inicio
  if (!entrenamientoIniciado) {
    return (
      <Card className="text-center">
        <h1 className="text-2xl font-bold text-white mb-2">{rutinaNombre}</h1>
        <p className="text-gray-400 mb-8">{t.ejercicios(ejercicios.length)}</p>

        <button
          onClick={iniciarEntrenamiento}
          className="w-full max-w-xs mx-auto py-4 px-6 bg-gradient-to-r from-emerald-400 to-emerald-500 text-black font-semibold rounded-xl text-lg hover:from-emerald-500 hover:to-emerald-600 transition-all"
        >
          <div className="flex items-center justify-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            </svg>
            {t.comenzar}
          </div>
        </button>
      </Card>
    );
  }

  // Pantalla de descanso
  if (descansoActivo) {
    return (
      <div className="text-center">
        {/* Timer de descanso */}
        <Card className="mb-6">
          <p className="text-gray-400 mb-2">{t.descanso}</p>
          <p className="text-6xl font-bold text-emerald-400 tabular-nums mb-4">
            {formatearTiempo(tiempoDescanso)}
          </p>
          <button
            onClick={saltarDescanso}
            className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            {t.saltarDescanso}
          </button>
        </Card>

        {/* Próximo ejercicio */}
        <Card>
          <div className="flex items-center gap-4">
            <ImagenEjercicio
              url={ejercicioActual.ejercicios.url_imagen}
              nombre={ejercicioActual.ejercicios.nombre}
              className="w-16 h-16 rounded-xl"
              iconoClassName="w-8 h-8"
            />
            <div className="text-left">
              <p className="text-sm text-gray-500 mb-1">{t.proximaSerie}</p>
              <h3 className="text-xl font-semibold text-white">{ejercicioActual.ejercicios.nombre}</h3>
              <p className="text-gray-400">
                {t.serieDe(serieActual, ejercicioActual.series)}
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Pantalla de ejercicio activo
  return (
    <div>
      {/* Header con progreso y tiempo */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => router.back()}
          className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center">
          <p className="text-sm text-gray-500">{t.tiempoTotal}</p>
          <p className="text-lg font-semibold text-white tabular-nums">
            {formatearTiempo(tiempoTotal)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-sm text-gray-500">{t.progreso}</p>
          <p className="text-lg font-semibold text-emerald-400">{progreso}%</p>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="h-1 bg-gray-800 rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${progreso}%` }}
        />
      </div>

      {/* Aviso si falló el guardado del registro */}
      {errorGuardado && (
        <div className="mb-4 px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-400 text-center">
          {t.errorGuardado}
        </div>
      )}

      {/* Ejercicio actual */}
      <Card className="mb-4">
        <p className="text-sm text-gray-500 text-center mb-3">
          {t.ejercicioDe(ejercicioActualIndex + 1, ejercicios.length)}
        </p>

        {/* Imagen grande y protagonista */}
        <ImagenEjercicio
          url={ejercicioActual.ejercicios.url_imagen}
          nombre={ejercicioActual.ejercicios.nombre}
          className="w-full aspect-square max-w-sm mx-auto rounded-2xl"
          iconoClassName="w-16 h-16"
        />

        <h2 className="text-xl font-bold text-white text-center mt-4">
          {ejercicioActual.ejercicios.nombre}
        </h2>

        {/* Cómo ejecutarlo: útil sobre todo cuando no hay imagen o no sabés el ejercicio.
            Prioriza la copia guardada en esta rutina; si no la tiene, usa la del catálogo. */}
        {(ejercicioActual.instrucciones ?? ejercicioActual.ejercicios.instrucciones) && (
          <details className="group mt-3">
            <summary className="flex items-center justify-center gap-1.5 cursor-pointer select-none list-none text-sm text-emerald-400 hover:text-emerald-300 [&::-webkit-details-marker]:hidden">
              <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              {t.comoHacerlo}
            </summary>
            <p className="text-sm text-gray-300 leading-relaxed mt-2 px-2 text-center">
              {ejercicioActual.instrucciones ?? ejercicioActual.ejercicios.instrucciones}
            </p>
          </details>
        )}

        {/* Serie actual (el cardio es una única actividad continua, sin series) */}
        {!esCardio && (
          <div className="text-center py-6 border-y border-gray-800 mt-4">
            <p className="text-gray-400 mb-2">{t.serieActual}</p>
            <p className="text-5xl font-bold text-white mb-1">
              {serieActual} / {ejercicioActual.series}
            </p>

            {/* Progresión de peso por serie: dónde estás parado dentro del esquema ascendente */}
            {ejercicioActual.pesos_series && ejercicioActual.pesos_series.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1 mt-3">
                {ejercicioActual.pesos_series.map((peso, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <span
                      className={`text-xs px-2 py-1 rounded tabular-nums ${
                        i === serieActual - 1
                          ? 'bg-emerald-500/20 text-emerald-400 font-semibold'
                          : 'bg-gray-800 text-gray-500'
                      }`}
                    >
                      S{i + 1}: {peso}kg
                    </span>
                    {i < ejercicioActual.pesos_series!.length - 1 && (
                      <span className="text-gray-700 text-xs">→</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Controles de peso y reps (o solo minutos si es cardio) */}
        <div className={`grid gap-4 mt-4 ${esCardio ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {/* Repeticiones / Minutos */}
          <div>
            <p className="text-sm text-gray-500 mb-2 text-center">{esCardio ? t.minutos : t.repeticiones}</p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setRepsActuales((prev) => Math.max(1, prev - 1))}
                className="w-10 h-10 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition-colors"
              >
                -
              </button>
              <span className="text-2xl font-bold text-white w-12 text-center tabular-nums">
                {repsActuales}
              </span>
              <button
                onClick={() => setRepsActuales((prev) => prev + 1)}
                className="w-10 h-10 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Peso (no aplica a cardio) */}
          {!esCardio && (
            <div>
              <p className="text-sm text-gray-500 mb-2 text-center">{t.peso}</p>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => setPesoActual((prev) => Math.max(0, (prev || 0) - 2.5))}
                  className="w-10 h-10 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition-colors"
                >
                  -
                </button>
                <span className="text-2xl font-bold text-white w-16 text-center tabular-nums">
                  {pesoActual ?? '-'}
                </span>
                <button
                  onClick={() => setPesoActual((prev) => (prev || 0) + 2.5)}
                  className="w-10 h-10 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>

      </Card>

      {/* Botón completar serie */}
      <button
        onClick={completarSerie}
        className="w-full py-4 px-6 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold rounded-xl text-lg transition-colors"
      >
        {serieActual < ejercicioActual.series
          ? t.completarSerie
          : ejercicioActualIndex < ejercicios.length - 1
            ? t.siguienteEjercicio
            : t.finalizarEntrenamiento}
      </button>
    </div>
  );
}
