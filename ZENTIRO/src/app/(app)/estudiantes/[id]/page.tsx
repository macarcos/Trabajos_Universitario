/**
 * Página de detalle de estudiante
 * Muestra info del estudiante, rutinas asignadas, permite asignar nuevas
 */

import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { Card, EmptyState } from '@/components/ui';
import { AccionesEstudiante } from '@/components/entrenador/AccionesEstudiante';
import { AsignarRutina } from '@/components/entrenador/AsignarRutina';
import { BotonIniciarChat } from '@/components/chat';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Perfil, EntrenadorEstudiante, Rutina } from '@/types/database.types';

const TEXTOS = {
  es: {
    misEstudiantes: 'Mis estudiantes',
    sinNombre: 'Sin nombre',
    sinEmail: 'Sin email',
    objetivo: {
      perder_peso: 'Perder peso',
      ganar_musculo: 'Ganar músculo',
      mantener: 'Mantenerse',
      resistencia: 'Resistencia',
      flexibilidad: 'Flexibilidad',
    } as Record<string, string>,
    nivel: {
      principiante: 'Principiante',
      intermedio: 'Intermedio',
      avanzado: 'Avanzado',
    } as Record<string, string>,
    diasPorSemana: (n: number) => `${n} días/sem`,
    estudianteFallback: 'estudiante',
    peso: 'Peso',
    altura: 'Altura',
    rutinasAsignadas: 'Rutinas asignadas',
    sinRutinasTitulo: 'Sin rutinas asignadas',
    sinRutinasDesc: 'Asigna una de tus rutinas o crea una nueva personalizada para este estudiante.',
    locale: 'es-ES',
  },
  en: {
    misEstudiantes: 'My students',
    sinNombre: 'No name',
    sinEmail: 'No email',
    objetivo: {
      perder_peso: 'Lose weight',
      ganar_musculo: 'Build muscle',
      mantener: 'Maintain',
      resistencia: 'Endurance',
      flexibilidad: 'Flexibility',
    } as Record<string, string>,
    nivel: {
      principiante: 'Beginner',
      intermedio: 'Intermediate',
      avanzado: 'Advanced',
    } as Record<string, string>,
    diasPorSemana: (n: number) => `${n} days/wk`,
    estudianteFallback: 'student',
    peso: 'Weight',
    altura: 'Height',
    rutinasAsignadas: 'Assigned routines',
    sinRutinasTitulo: 'No routines assigned',
    sinRutinasDesc: 'Assign one of your routines or create a new custom one for this student.',
    locale: 'en-US',
  },
};

// Type definitions for Supabase query results
type PerfilNombre = Pick<Perfil, 'nombre_completo'>;

type PerfilRol = Pick<Perfil, 'rol'>;

type RelacionEstudiante = Pick<EntrenadorEstudiante, 'id' | 'creado_en'>;

type EstudiantePerfil = Pick<Perfil,
  'id' | 'nombre_completo' | 'email' | 'avatar_url' | 'objetivo' | 'nivel' | 'peso_kg' | 'altura_cm' | 'dias_entrenamiento'
>;

type RutinaEstudiante = Pick<Rutina, 'id' | 'nombre' | 'descripcion' | 'creado_en'>;

type RutinaDisponible = Pick<Rutina, 'id' | 'nombre' | 'descripcion'>;

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('nombre_completo')
    .eq('id', id)
    .single();

  const perfil = perfilData as PerfilNombre | null;

  return {
    title: perfil ? `${perfil.nombre_completo} | Zentiro` : 'Estudiante | Zentiro',
  };
}

export default async function EstudianteDetallePage({ params }: Props) {
  const { id: estudianteId } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Verificar que es entrenador
  const { data: miPerfilData } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single();

  const miPerfil = miPerfilData as PerfilRol | null;

  if (miPerfil?.rol !== 'entrenador') {
    redirect('/dashboard');
  }

  // Verificar vínculo con el estudiante
  const { data: relacionData } = await supabase
    .from('entrenador_estudiante')
    .select('id, creado_en')
    .eq('id_entrenador', user.id)
    .eq('id_estudiante', estudianteId)
    .single();

  const relacion = relacionData as RelacionEstudiante | null;

  if (!relacion) {
    notFound();
  }

  // Obtener perfil del estudiante
  const { data: estudianteData } = await supabase
    .from('perfiles')
    .select('id, nombre_completo, email, avatar_url, objetivo, nivel, peso_kg, altura_cm, dias_entrenamiento')
    .eq('id', estudianteId)
    .single();

  const estudiante = estudianteData as EstudiantePerfil | null;

  if (!estudiante) {
    notFound();
  }

  // Obtener rutinas del estudiante creadas por este entrenador
  const { data: rutinasEstudianteData } = await supabase
    .from('rutinas')
    .select('id, nombre, descripcion, creado_en')
    .eq('id_perfil', estudianteId)
    .eq('asignada_por', user.id)
    .order('creado_en', { ascending: false });

  const rutinasEstudiante = (rutinasEstudianteData || []) as RutinaEstudiante[];

  // Obtener mis rutinas para poder asignar
  const { data: misRutinasData } = await supabase
    .from('rutinas')
    .select('id, nombre, descripcion')
    .eq('id_perfil', user.id)
    .order('creado_en', { ascending: false });

  const misRutinas = (misRutinasData || []) as RutinaDisponible[];

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  const iniciales = (estudiante.nombre_completo || estudiante.email || 'Usuario')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/estudiantes"
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.misEstudiantes}
        </Link>
      </div>

      {/* Info del estudiante */}
      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          {/* Avatar */}
          {estudiante.avatar_url ? (
            <img
              src={estudiante.avatar_url}
              alt=""
              className="w-20 h-20 rounded-2xl object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-2xl font-bold">
              {iniciales}
            </div>
          )}

          {/* Info */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">
              {estudiante.nombre_completo || t.sinNombre}
            </h1>
            <p className="text-gray-400">{estudiante.email || t.sinEmail}</p>

            <div className="flex flex-wrap gap-3 mt-3">
              {estudiante.objetivo && (
                <span className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                  {t.objetivo[estudiante.objetivo]}
                </span>
              )}
              {estudiante.nivel && (
                <span className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                  {t.nivel[estudiante.nivel]}
                </span>
              )}
              {estudiante.dias_entrenamiento && (
                <span className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                  {t.diasPorSemana(estudiante.dias_entrenamiento)}
                </span>
              )}
            </div>
          </div>

          {/* Acciones */}
          <div className="flex items-center gap-2">
            <BotonIniciarChat
              usuarioId={estudianteId}
              nombreUsuario={estudiante.nombre_completo || t.estudianteFallback}
              variante="icono"
            />
            <AccionesEstudiante estudianteId={estudianteId} />
          </div>
        </div>

        {/* Datos adicionales */}
        {(estudiante.peso_kg || estudiante.altura_cm) && (
          <div className="flex gap-6 mt-4 pt-4 border-t border-gray-800">
            {estudiante.peso_kg && (
              <div>
                <p className="text-sm text-gray-500">{t.peso}</p>
                <p className="text-lg font-semibold text-white">{estudiante.peso_kg} kg</p>
              </div>
            )}
            {estudiante.altura_cm && (
              <div>
                <p className="text-sm text-gray-500">{t.altura}</p>
                <p className="text-lg font-semibold text-white">{estudiante.altura_cm} cm</p>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Asignar rutina */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{t.rutinasAsignadas}</h2>
        <AsignarRutina
          estudianteId={estudianteId}
          rutinasDisponibles={misRutinas || []}
        />
      </div>

      {/* Rutinas del estudiante */}
      {!rutinasEstudiante || rutinasEstudiante.length === 0 ? (
        <Card>
          <EmptyState
            icono={
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            }
            titulo={t.sinRutinasTitulo}
            descripcion={t.sinRutinasDesc}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {rutinasEstudiante.map((rutina) => (
            <Link key={rutina.id} href={`/rutinas/${rutina.id}`}>
              <Card hover>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-white">{rutina.nombre}</h3>
                    </div>
                    {rutina.descripcion && (
                      <p className="text-sm text-gray-400 mt-1 line-clamp-1">{rutina.descripcion}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(rutina.creado_en).toLocaleDateString(t.locale)}
                    </p>
                  </div>
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
