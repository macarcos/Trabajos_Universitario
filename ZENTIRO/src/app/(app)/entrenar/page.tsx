/**
 * Página de entrenamiento
 * Puede recibir un parámetro de rutina o mostrar lista de rutinas disponibles
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, EmptyState } from '@/components/ui';
import { ModoEntrenamiento } from '@/components/rutinas';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Ejercicio } from '@/types/database.types';

const TEXTOS = {
  es: {
    titulo: 'Entrenar',
    subtitulo: 'Selecciona una rutina para comenzar',
    sinRutinasTitulo: 'Sin rutinas para entrenar',
    sinRutinasDesc: 'Crea tu primera rutina para poder iniciar un entrenamiento',
    crearRutina: 'Crear rutina',
    iniciar: 'Iniciar',
    locale: 'es-ES',
  },
  en: {
    titulo: 'Train',
    subtitulo: 'Select a routine to get started',
    sinRutinasTitulo: 'No routines to train with',
    sinRutinasDesc: 'Create your first routine so you can start a workout',
    crearRutina: 'Create routine',
    iniciar: 'Start',
    locale: 'en-US',
  },
};

// Tipos alineados al esquema real (rutinas.id_perfil, rutina_ejercicios.id_rutina/id_ejercicio,
// sin columnas dia_semana/notas/activa que no existen en las tablas reales)
type RutinaEjercicioConDetalle = {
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
};

type RutinaDetalle = {
  id: string;
  nombre: string;
  rutina_ejercicios: RutinaEjercicioConDetalle[];
};

type RutinaListItem = {
  id: string;
  nombre: string;
  objetivo: string | null;
  creado_en: string;
};

export const metadata: Metadata = {
  title: 'Entrenar | Zentiro',
};

interface Props {
  searchParams: Promise<{ rutina?: string }>;
}

export default async function EntrenarPage({ searchParams }: Props) {
  const { rutina: rutinaId } = await searchParams;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Si hay ID de rutina, cargar esa rutina
  if (rutinaId) {
    const { data: rutinaData } = await supabase
      .from('rutinas')
      .select(`
        id,
        nombre,
        rutina_ejercicios (
          id,
          orden,
          series,
          repeticiones,
          peso_sugerido_kg,
          descanso_segundos,
          fase,
          pesos_series,
          instrucciones,
          ejercicios (*)
        )
      `)
      .eq('id', rutinaId)
      .eq('id_perfil', user.id)
      .single();

    const rutina = rutinaData as RutinaDetalle | null;

    if (rutina) {
      // Ordenar ejercicios (no hay columna de día: el orden global ya refleja la secuencia)
      rutina.rutina_ejercicios.sort((a, b) => a.orden - b.orden);

      return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
          <ModoEntrenamiento
            rutinaId={rutina.id}
            rutinaNombre={rutina.nombre}
            ejercicios={rutina.rutina_ejercicios}
          />
        </div>
      );
    }
  }

  // Si no hay rutina específica, mostrar lista de rutinas disponibles
  const { data: rutinasData } = await supabase
    .from('rutinas')
    .select('id, nombre, objetivo, creado_en')
    .eq('id_perfil', user.id)
    .is('asignada_por', null)
    .order('creado_en', { ascending: false });

  const rutinas = (rutinasData || []) as RutinaListItem[];

  const objetivoEmoji: Record<string, string> = {
    perder_peso: '🔥',
    ganar_musculo: '💪',
    mantener: '⚖️',
    resistencia: '🏃',
    flexibilidad: '🧘',
  };

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
        <p className="text-gray-400 mt-1">{t.subtitulo}</p>
      </div>

      {!rutinas || rutinas.length === 0 ? (
        <Card>
          <EmptyState
            icono={
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            titulo={t.sinRutinasTitulo}
            descripcion={t.sinRutinasDesc}
            accion={{
              label: t.crearRutina,
              href: '/rutinas/nueva',
            }}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {rutinas.map((rutina) => (
            <Link key={rutina.id} href={`/entrenar?rutina=${rutina.id}`}>
              <Card hover>
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-emerald-500/20 rounded-xl">
                    <span className="text-2xl">
                      {rutina.objetivo ? objetivoEmoji[rutina.objetivo] : '🎯'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{rutina.nombre}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(rutina.creado_en).toLocaleDateString(t.locale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400">
                    <span className="text-sm font-medium">{t.iniciar}</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    </svg>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
