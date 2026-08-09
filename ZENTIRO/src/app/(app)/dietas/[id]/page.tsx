/**
 * Página de detalle de dieta
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { DetalleDieta } from '@/components/dietas';
import type { Metadata } from 'next';
import type { Dieta, Comida } from '@/types/database.types';

// Type definitions for Supabase query results
type DietaMetadata = Pick<Dieta, 'nombre'>;

type DietaDetalle = Dieta & {
  comidas: Comida[];
};

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();

  const { data: dietaData } = await supabase
    .from('dietas')
    .select('nombre')
    .eq('id', id)
    .single();

  const dieta = dietaData as DietaMetadata | null;

  return {
    title: dieta ? `${dieta.nombre} | Zentiro` : 'Dieta | Zentiro',
  };
}

export default async function DietaDetallePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: dietaData, error } = await supabase
    .from('dietas')
    .select(`
      *,
      comidas (*)
    `)
    .eq('id', id)
    .eq('id_perfil', user.id)
    .single();

  const dieta = dietaData as DietaDetalle | null;

  if (error || !dieta) {
    notFound();
  }

  // Ordenar comidas por posición en el día (no hay columna de día/tipo: el orden es lo único
  // que define la secuencia, igual que en rutina_ejercicios)
  dieta.comidas.sort((a, b) => a.orden - b.orden);

  async function eliminarDieta() {
    'use server';

    const serviceClient = await createServiceClient();

    // Eliminar comidas primero
    await serviceClient
      .from('comidas')
      .delete()
      .eq('id_dieta', id);

    // Eliminar dieta
    await serviceClient
      .from('dietas')
      .delete()
      .eq('id', id);

    revalidatePath('/dietas');
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <DetalleDieta dieta={dieta} onEliminar={eliminarDieta} />
    </div>
  );
}
