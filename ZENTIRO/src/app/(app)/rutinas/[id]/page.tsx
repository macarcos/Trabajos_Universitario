/**
 * Página de detalle de rutina
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { DetalleRutina } from '@/components/rutinas';
import type { Metadata } from 'next';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();

  const { data: rutinaMetadata } = await supabase
    .from('rutinas')
    .select('nombre')
    .eq('id', id)
    .single();

  const rutina = rutinaMetadata as { nombre: string } | null;

  return {
    title: rutina ? `${rutina.nombre} | Zentiro` : 'Rutina | Zentiro',
  };
}

export default async function RutinaDetallePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: rutinaData, error } = await supabase
    .from('rutinas')
    .select(`
      *,
      rutina_ejercicios (
        *,
        ejercicios (*)
      )
    `)
    .eq('id', id)
    .eq('id_perfil', user.id)
    .single();

  if (error || !rutinaData) {
    notFound();
  }

  // Type assertion for the rutina data
  const rutina = rutinaData as {
    id: string;
    nombre: string;
    descripcion: string | null;
    objetivo: string | null;
    nivel: string | null;
    generada_por_ia: boolean;
    creado_en: string;
    rutina_ejercicios: Array<{
      id: string;
      orden: number;
      series: number;
      repeticiones: number;
      peso_sugerido_kg: number | null;
      descanso_segundos: number;
      fase: 'calentamiento' | 'principal' | 'estiramiento';
      pesos_series: number[] | null;
      instrucciones: string | null;
      ejercicios: Record<string, unknown>;
    }>;
  };

  // Ordenar ejercicios (no hay columna de día: el orden global ya refleja la secuencia)
  rutina.rutina_ejercicios.sort((a: { orden: number }, b: { orden: number }) => a.orden - b.orden);

  async function eliminarRutina() {
    'use server';

    const serviceClient = await createServiceClient();

    // Eliminar ejercicios primero
    await serviceClient
      .from('rutina_ejercicios')
      .delete()
      .eq('id_rutina', id);

    // Eliminar rutina
    await serviceClient
      .from('rutinas')
      .delete()
      .eq('id', id);

    revalidatePath('/rutinas');
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <DetalleRutina rutina={rutina as any} onEliminar={eliminarRutina} />
    </div>
  );
}
