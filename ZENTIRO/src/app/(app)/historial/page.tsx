/**
 * Historial de entrenamientos: series reales registradas en el modo Entrenar,
 * agrupadas por día + rutina.
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, EmptyState } from '@/components/ui';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Idioma } from '@/lib/i18n';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Historial | Zentiro',
};

const TEXTOS = {
  es: {
    titulo: 'Historial',
    subtitulo: 'Tus entrenamientos completados, serie por serie',
    sinRegistrosTitulo: 'Todavía no registraste entrenamientos',
    sinRegistrosDesc: 'Cuando completes series en el modo Entrenar, van a aparecer acá',
    irAEntrenar: 'Ir a entrenar',
    hoy: 'Hoy',
    ayer: 'Ayer',
    rutinaEliminada: 'Rutina eliminada',
    ejercicioEliminado: 'Ejercicio eliminado',
    series: (n: number) => `${n} ${n === 1 ? 'serie' : 'series'}`,
    serieReps: (numero: number, reps: number) => `Serie ${numero}: ${reps} reps`,
    locale: 'es-ES',
  },
  en: {
    titulo: 'History',
    subtitulo: 'Your completed workouts, set by set',
    sinRegistrosTitulo: "You haven't logged any workouts yet",
    sinRegistrosDesc: 'When you complete sets in Train mode, they will show up here',
    irAEntrenar: 'Go train',
    hoy: 'Today',
    ayer: 'Yesterday',
    rutinaEliminada: 'Deleted routine',
    ejercicioEliminado: 'Deleted exercise',
    series: (n: number) => `${n} ${n === 1 ? 'set' : 'sets'}`,
    serieReps: (numero: number, reps: number) => `Set ${numero}: ${reps} reps`,
    locale: 'en-US',
  },
};

type Textos = (typeof TEXTOS)[Idioma];

type RegistroRow = {
  id: string;
  id_rutina: string | null;
  id_ejercicio: string | null;
  numero_serie: number;
  repeticiones_hechas: number;
  peso_usado_kg: number | null;
  creado_en: string;
  rutinas: { nombre: string } | null;
  ejercicios: { nombre: string; url_imagen: string | null } | null;
};

interface SerieHistorial {
  numero_serie: number;
  repeticiones_hechas: number;
  peso_usado_kg: number | null;
}

interface EjercicioHistorial {
  id_ejercicio: string | null;
  nombre: string;
  url_imagen: string | null;
  series: SerieHistorial[];
}

interface SesionHistorial {
  clave: string;
  rutinaNombre: string;
  ejercicios: EjercicioHistorial[];
}

interface DiaHistorial {
  claveDia: string;
  etiqueta: string;
  sesiones: SesionHistorial[];
}

// Clave de día en horario LOCAL (00:00 a 23:59 del día del usuario, no UTC)
function claveDiaLocal(fecha: Date): string {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function etiquetaDelDia(claveDia: string, t: Textos): string {
  const hoy = claveDiaLocal(new Date());
  const ayer = claveDiaLocal(new Date(Date.now() - 24 * 60 * 60 * 1000));

  if (claveDia === hoy) return t.hoy;
  if (claveDia === ayer) return t.ayer;

  const partes = claveDia.split('-').map(Number);
  const y = partes[0] ?? 0;
  const m = partes[1] ?? 1;
  const d = partes[2] ?? 1;
  return new Date(y, m - 1, d).toLocaleDateString(t.locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function agruparPorDia(registros: RegistroRow[], t: Textos): DiaHistorial[] {
  const sesionesPorClave = new Map<string, SesionHistorial>();
  const diaDeSesion = new Map<string, string>();

  for (const r of registros) {
    const fecha = new Date(r.creado_en);
    const claveDia = claveDiaLocal(fecha);
    const claveSesion = `${claveDia}__${r.id_rutina ?? 'sin-rutina'}`;

    let sesion = sesionesPorClave.get(claveSesion);
    if (!sesion) {
      sesion = {
        clave: claveSesion,
        rutinaNombre: r.rutinas?.nombre ?? t.rutinaEliminada,
        ejercicios: [],
      };
      sesionesPorClave.set(claveSesion, sesion);
      diaDeSesion.set(claveSesion, claveDia);
    }

    let ejercicio = sesion.ejercicios.find((e) => e.id_ejercicio === r.id_ejercicio);
    if (!ejercicio) {
      ejercicio = {
        id_ejercicio: r.id_ejercicio,
        nombre: r.ejercicios?.nombre ?? t.ejercicioEliminado,
        url_imagen: r.ejercicios?.url_imagen ?? null,
        series: [],
      };
      sesion.ejercicios.push(ejercicio);
    }

    ejercicio.series.push({
      numero_serie: r.numero_serie,
      repeticiones_hechas: r.repeticiones_hechas,
      peso_usado_kg: r.peso_usado_kg,
    });
  }

  const diasPorClave = new Map<string, DiaHistorial>();
  for (const [claveSesion, sesion] of sesionesPorClave) {
    for (const e of sesion.ejercicios) {
      e.series.sort((a, b) => a.numero_serie - b.numero_serie);
    }

    const claveDia = diaDeSesion.get(claveSesion)!;
    let dia = diasPorClave.get(claveDia);
    if (!dia) {
      dia = { claveDia, etiqueta: etiquetaDelDia(claveDia, t), sesiones: [] };
      diasPorClave.set(claveDia, dia);
    }
    dia.sesiones.push(sesion);
  }

  return Array.from(diasPorClave.values()).sort((a, b) => (a.claveDia < b.claveDia ? 1 : -1));
}

export default async function HistorialPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: registrosData, error } = await supabase
    .from('registros_entrenamiento')
    .select(`
      id,
      id_rutina,
      id_ejercicio,
      numero_serie,
      repeticiones_hechas,
      peso_usado_kg,
      creado_en,
      rutinas ( nombre ),
      ejercicios ( nombre, url_imagen )
    `)
    .eq('id_perfil', user.id)
    .order('creado_en', { ascending: false });

  if (error) {
    console.error('[HistorialPage] Error cargando registros:', error);
  }

  const registros = (registrosData || []) as unknown as RegistroRow[];
  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];
  const dias = agruparPorDia(registros, t);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
        <p className="text-gray-400 mt-1">{t.subtitulo}</p>
      </div>

      {dias.length === 0 ? (
        <Card>
          <EmptyState
            icono={
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            titulo={t.sinRegistrosTitulo}
            descripcion={t.sinRegistrosDesc}
            accion={{
              label: t.irAEntrenar,
              href: '/entrenar',
            }}
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {dias.map((dia) => (
            <section key={dia.claveDia}>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-400 mb-2.5 px-1">
                {dia.etiqueta}
              </h2>

              <div className="space-y-3">
                {dia.sesiones.map((sesion) => {
                  const totalSeries = sesion.ejercicios.reduce((sum, e) => sum + e.series.length, 0);

                  return (
                    <details
                      key={sesion.clave}
                      className="group bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden"
                    >
                      {/* Vista resumida: solo nombre de la rutina. Clic para abrir el detalle. */}
                      <summary
                        className="flex items-center justify-between gap-4 p-4 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden hover:bg-gray-800/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <h3 className="font-semibold text-white truncate">{sesion.rutinaNombre}</h3>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm text-gray-500 hidden sm:inline">
                            {t.series(totalSeries)}
                          </span>
                          <svg
                            className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </summary>

                      {/* Detalle: ejercicios, series, repeticiones, peso e imagen */}
                      <div className="px-4 pb-4 pt-1 border-t border-gray-800 space-y-3">
                        {sesion.ejercicios.map((ej) => (
                          <div
                            key={ej.id_ejercicio ?? ej.nombre}
                            className="flex items-start gap-3 p-3 mt-3 bg-gray-800/50 rounded-lg"
                          >
                            <div className="w-14 h-14 bg-gray-700 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                              {ej.url_imagen ? (
                                <img
                                  src={ej.url_imagen}
                                  alt={ej.nombre}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-white">{ej.nombre}</p>
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {ej.series.map((s, i) => (
                                  <span
                                    key={i}
                                    className="text-xs px-2 py-1 bg-gray-700 rounded text-gray-300 tabular-nums"
                                  >
                                    {t.serieReps(s.numero_serie, s.repeticiones_hechas)}
                                    {s.peso_usado_kg ? ` × ${s.peso_usado_kg}kg` : ''}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
