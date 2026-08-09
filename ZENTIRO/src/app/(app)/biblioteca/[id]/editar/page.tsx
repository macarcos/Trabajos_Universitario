/**
 * Editar una rutina existente de la biblioteca del entrenador
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { ConstructorRutina } from '@/components/biblioteca';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Ejercicio, ObjetivoTipo, NivelTipo } from '@/types/database.types';

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Editar Rutina | Zentiro',
};

const TEXTOS = {
  es: {
    miBiblioteca: 'Mi biblioteca',
    titulo: 'Editar Rutina',
    ejercicioFallback: 'Ejercicio',
  },
  en: {
    miBiblioteca: 'My library',
    titulo: 'Edit Routine',
    ejercicioFallback: 'Exercise',
  },
};

export default async function EditarRutinaBibliotecaPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const serviceClient = await createServiceClient();

  const { data: rutinaData } = await serviceClient
    .from('rutinas')
    .select('id, id_perfil, es_plantilla, nombre, descripcion, objetivo, nivel, dias_por_semana')
    .eq('id', id)
    .maybeSingle();

  const rutina = rutinaData as {
    id: string;
    id_perfil: string;
    es_plantilla: boolean;
    nombre: string;
    descripcion: string | null;
    objetivo: ObjetivoTipo | null;
    nivel: NivelTipo | null;
    dias_por_semana: number | null;
  } | null;

  if (!rutina || rutina.id_perfil !== user.id || !rutina.es_plantilla) {
    notFound();
  }

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  const { data: ejerciciosData } = await serviceClient
    .from('rutina_ejercicios')
    .select('id_ejercicio, orden, series, repeticiones, peso_sugerido_kg, descanso_segundos, instrucciones, ejercicios (id, nombre, grupo_muscular, url_imagen)')
    .eq('id_rutina', id)
    .order('orden');

  type EjercicioConCatalogo = {
    id_ejercicio: string;
    orden: number;
    series: number;
    repeticiones: number;
    peso_sugerido_kg: number | null;
    descanso_segundos: number;
    instrucciones: string | null;
    ejercicios: { id: string; nombre: string; grupo_muscular: string; url_imagen: string | null };
  };

  const ejercicios = ((ejerciciosData ?? []) as unknown as EjercicioConCatalogo[]).map((ej) => ({
    idEjercicio: ej.id_ejercicio,
    nombre: ej.ejercicios?.nombre ?? t.ejercicioFallback,
    grupoMuscular: ej.ejercicios?.grupo_muscular ?? '',
    urlImagen: ej.ejercicios?.url_imagen ?? null,
    series: ej.series,
    repeticiones: ej.repeticiones,
    pesoSugeridoKg: ej.peso_sugerido_kg,
    descansoSegundos: ej.descanso_segundos,
    instrucciones: ej.instrucciones,
  }));

  const { data: catalogoData } = await serviceClient.from('ejercicios').select('*').order('nombre');
  const catalogo = (catalogoData ?? []) as Ejercicio[];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <Link
          href="/biblioteca"
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.miBiblioteca}
        </Link>
        <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
      </div>

      <ConstructorRutina
        catalogo={catalogo}
        rutinaIdParaEditar={rutina.id}
        datosIniciales={{
          nombre: rutina.nombre,
          descripcion: rutina.descripcion,
          objetivo: rutina.objetivo,
          nivel: rutina.nivel,
          diasPorSemana: rutina.dias_por_semana,
          ejercicios,
        }}
      />
    </div>
  );
}
