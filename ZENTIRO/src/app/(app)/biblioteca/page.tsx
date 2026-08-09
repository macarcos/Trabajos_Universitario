/**
 * Biblioteca de rutinas del entrenador: rutinas propias reutilizables
 * (plantillas) para enviar a estudiantes cuantas veces quiera.
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, EmptyState } from '@/components/ui';
import { ListaPlantillas } from '@/components/biblioteca';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Rutina, ObjetivoTipo, NivelTipo, RolTipo } from '@/types/database.types';

type PerfilRol = { rol: RolTipo };

type PlantillaRow = Pick<Rutina, 'id' | 'nombre' | 'descripcion' | 'objetivo' | 'nivel' | 'creado_en'>;

export const metadata: Metadata = {
  title: 'Mi Biblioteca de Rutinas | Zentiro',
};

const TEXTOS = {
  es: {
    titulo: 'Mi Biblioteca de Rutinas',
    subtitulo: 'Creá una rutina una vez y enviala a quien quieras, cuando quieras',
    nuevaRutina: 'Nueva rutina',
    vaciaTitulo: 'Tu biblioteca está vacía',
    vaciaDesc: 'Creá tu primera rutina reutilizable para empezar a enviarla a tus estudiantes.',
    crearPrimera: 'Crear mi primera rutina',
  },
  en: {
    titulo: 'My Routine Library',
    subtitulo: 'Build a routine once and send it to anyone, whenever you want',
    nuevaRutina: 'New routine',
    vaciaTitulo: 'Your library is empty',
    vaciaDesc: 'Create your first reusable routine to start sending it to your students.',
    crearPrimera: 'Create my first routine',
  },
};

export default async function BibliotecaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: perfilData } = await supabase.from('perfiles').select('rol').eq('id', user.id).single();
  if ((perfilData as PerfilRol | null)?.rol !== 'entrenador') {
    redirect('/dashboard');
  }

  const serviceClient = await createServiceClient();

  // Plantillas de la biblioteca (rutinas propias marcadas como reutilizables)
  const { data: plantillasData } = await serviceClient
    .from('rutinas')
    .select('id, nombre, descripcion, objetivo, nivel, creado_en')
    .eq('id_perfil', user.id)
    .eq('es_plantilla', true)
    .order('creado_en', { ascending: false });

  const plantillas = (plantillasData ?? []) as PlantillaRow[];

  // Estudiantes conectados (para el modal de "enviar")
  const { data: vinculosData } = await serviceClient
    .from('entrenador_estudiante')
    .select('id_estudiante')
    .eq('id_entrenador', user.id);

  const idsEstudiantes = ((vinculosData ?? []) as Array<{ id_estudiante: string }>).map((v) => v.id_estudiante);

  let estudiantesConectados: Array<{ id: string; nombre: string | null; email: string | null }> = [];
  if (idsEstudiantes.length > 0) {
    const { data } = await serviceClient
      .from('perfiles')
      .select('id, nombre_completo, email')
      .in('id', idsEstudiantes);
    estudiantesConectados = ((data ?? []) as Array<{ id: string; nombre_completo: string | null; email: string | null }>).map((p) => ({
      id: p.id,
      nombre: p.nombre_completo,
      email: p.email,
    }));
  }

  // Para cada plantilla: cantidad de ejercicios y a quiénes se les envió
  const plantillasConDetalle = await Promise.all(
    plantillas.map(async (p) => {
      const { count } = await serviceClient
        .from('rutina_ejercicios')
        .select('id', { count: 'exact', head: true })
        .eq('id_rutina', p.id);

      const { data: enviosData } = await serviceClient
        .from('rutinas')
        .select('id_perfil')
        .eq('plantilla_origen_id', p.id);

      const idsEnviados = ((enviosData ?? []) as Array<{ id_perfil: string }>).map((e) => e.id_perfil);
      const enviadaA = estudiantesConectados.filter((e) => idsEnviados.includes(e.id));

      return {
        id: p.id,
        nombre: p.nombre,
        descripcion: p.descripcion,
        objetivo: p.objetivo as ObjetivoTipo | null,
        nivel: p.nivel as NivelTipo | null,
        creado_en: p.creado_en,
        cantidadEjercicios: count ?? 0,
        enviadaA,
      };
    })
  );

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
          <p className="text-gray-400 mt-1">{t.subtitulo}</p>
        </div>
        <Link
          href="/biblioteca/nueva"
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-medium rounded-lg transition-colors whitespace-nowrap"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t.nuevaRutina}
        </Link>
      </div>

      {plantillasConDetalle.length === 0 ? (
        <Card>
          <EmptyState
            icono={
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            }
            titulo={t.vaciaTitulo}
            descripcion={t.vaciaDesc}
            accion={{ label: t.crearPrimera, href: '/biblioteca/nueva' }}
          />
        </Card>
      ) : (
        <ListaPlantillas plantillas={plantillasConDetalle} estudiantesConectados={estudiantesConectados} />
      )}
    </div>
  );
}
