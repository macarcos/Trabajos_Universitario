/**
 * Página del estudiante: ver a qué entrenador(es) está conectado, y unirse a uno nuevo con un código
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { UnirseEntrenador } from '@/components/entrenador/UnirseEntrenador';
import { MisEntrenadores } from '@/components/entrenador/MisEntrenadores';
import { RutinasAsignadas } from '@/components/entrenador/RutinasAsignadas';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mi Entrenador | Zentiro',
};

const TEXTOS = {
  es: {
    titulo: 'Mi Entrenador',
    conectado: 'Estos son los entrenadores a los que estás conectado',
    sinConectar: 'Todavía no estás conectado con ningún entrenador',
    rutinasAsignadas: 'Rutinas que te asignó tu entrenador',
  },
  en: {
    titulo: 'My Trainer',
    conectado: 'These are the trainers you are connected to',
    sinConectar: "You aren't connected to any trainer yet",
    rutinasAsignadas: 'Routines your trainer assigned you',
  },
};

export default async function MiEntrenadorPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: vinculosData } = await supabase
    .from('entrenador_estudiante')
    .select('id_entrenador')
    .eq('id_estudiante', user.id);

  const vinculos = (vinculosData || []) as Array<{ id_entrenador: string }>;
  const idsEntrenadores = vinculos.map((v) => v.id_entrenador);

  let entrenadores: Array<{ idEntrenador: string; nombre: string | null; email: string; avatarUrl: string | null }> = [];

  if (idsEntrenadores.length > 0) {
    // Cliente de servicio para leer perfiles de otros usuarios (los entrenadores conectados)
    const serviceClient = await createServiceClient();
    const { data: perfilesData } = await serviceClient
      .from('perfiles')
      .select('id, nombre_completo, email, avatar_url')
      .in('id', idsEntrenadores);

    entrenadores = ((perfilesData || []) as Array<{ id: string; nombre_completo: string | null; email: string; avatar_url: string | null }>)
      .map((p) => ({
        idEntrenador: p.id,
        nombre: p.nombre_completo,
        email: p.email,
        avatarUrl: p.avatar_url,
      }));
  }

  // Rutinas que le asignaron sus entrenadores (independientes de las que el propio
  // usuario genera con IA en "Mis Rutinas" — esas nunca se mezclan con estas)
  const { data: rutinasAsignadasData } = await supabase
    .from('rutinas')
    .select('id, nombre, descripcion, objetivo, creado_en, asignada_por, rutina_ejercicios (count)')
    .eq('id_perfil', user.id)
    .not('asignada_por', 'is', null)
    .order('creado_en', { ascending: false });

  const nombrePorEntrenador = new Map(entrenadores.map((e) => [e.idEntrenador, e.nombre || e.email]));

  const rutinasAsignadas = (
    (rutinasAsignadasData || []) as Array<{
      id: string;
      nombre: string;
      descripcion: string | null;
      objetivo: string | null;
      creado_en: string;
      asignada_por: string | null;
      rutina_ejercicios: Array<{ count: number }>;
    }>
  ).map((r) => ({
    id: r.id,
    nombre: r.nombre,
    descripcion: r.descripcion,
    objetivo: r.objetivo,
    creadoEn: r.creado_en,
    ejerciciosCount: r.rutina_ejercicios?.[0]?.count || 0,
    entrenadorNombre: r.asignada_por ? nombrePorEntrenador.get(r.asignada_por) || null : null,
  }));

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
        <p className="text-gray-400 mt-1">
          {entrenadores.length > 0 ? t.conectado : t.sinConectar}
        </p>
      </div>

      {entrenadores.length > 0 && <MisEntrenadores entrenadores={entrenadores} />}

      <UnirseEntrenador />

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-white mb-3">{t.rutinasAsignadas}</h2>
        <RutinasAsignadas rutinas={rutinasAsignadas} />
      </div>
    </div>
  );
}
