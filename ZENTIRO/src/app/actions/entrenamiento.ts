'use server';

/**
 * Server Actions para el registro real de progreso en el modo Entrenar
 */

import { createClient } from '@/lib/supabase/server';

interface RegistrarSerieParams {
  idRutina: string | null;
  idEjercicio: string;
  numeroSerie: number;
  repeticionesHechas: number;
  pesoUsadoKg: number | null;
}

// Tope de registros de historial por usuario: al superarlo se borran los más
// viejos, para no llenar la base de datos indefinidamente.
const MAX_REGISTROS_HISTORIAL = 30;

export async function registrarSerieAction(
  params: RegistrarSerieParams
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('registros_entrenamiento') as any).insert({
    id_perfil: user.id,
    id_rutina: params.idRutina,
    id_ejercicio: params.idEjercicio,
    numero_serie: params.numeroSerie,
    repeticiones_hechas: params.repeticionesHechas,
    peso_usado_kg: params.pesoUsadoKg,
  });

  if (error) {
    console.error('[registrarSerieAction] Error guardando serie:', error);
    return { error: 'No se pudo guardar el registro de la serie' };
  }

  await limpiarHistorialAntiguo(user.id);

  return {};
}

/**
 * Mantiene solo los MAX_REGISTROS_HISTORIAL registros más recientes del
 * usuario, borrando el resto.
 */
async function limpiarHistorialAntiguo(idPerfil: string): Promise<void> {
  const supabase = await createClient();

  const { data: idsAntiguos } = await supabase
    .from('registros_entrenamiento')
    .select('id')
    .eq('id_perfil', idPerfil)
    .order('creado_en', { ascending: false })
    .range(MAX_REGISTROS_HISTORIAL, MAX_REGISTROS_HISTORIAL + 999);

  if (!idsAntiguos || idsAntiguos.length === 0) return;

  await supabase
    .from('registros_entrenamiento')
    .delete()
    .in('id', idsAntiguos.map((r) => (r as { id: string }).id));
}
