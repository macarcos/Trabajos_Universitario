'use server';

/**
 * Server Actions para la biblioteca de rutinas del entrenador:
 * crear/editar/eliminar plantillas reutilizables, y enviarlas a estudiantes.
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { ObjetivoTipo, NivelTipo, RolTipo, FaseRutinaEjercicio } from '@/types/database.types';

type PerfilRol = { rol: RolTipo };

interface EjercicioManual {
  idEjercicio: string;
  orden: number;
  series: number;
  repeticiones: number;
  pesoSugeridoKg: number | null;
  descansoSegundos: number;
  instrucciones: string | null;
}

interface DatosRutinaManual {
  nombre: string;
  descripcion?: string;
  objetivo?: ObjetivoTipo;
  nivel?: NivelTipo;
  diasPorSemana?: number;
  ejercicios: EjercicioManual[];
}

async function esEntrenador(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<boolean> {
  const { data } = await supabase.from('perfiles').select('rol').eq('id', userId).single();
  return (data as PerfilRol | null)?.rol === 'entrenador';
}

function filasDeEjercicios(idRutina: string, ejercicios: EjercicioManual[]) {
  return ejercicios.map((ej, i) => ({
    id_rutina: idRutina,
    id_ejercicio: ej.idEjercicio,
    orden: ej.orden ?? i,
    series: ej.series,
    repeticiones: ej.repeticiones,
    peso_sugerido_kg: ej.pesoSugeridoKg,
    descanso_segundos: ej.descansoSegundos,
    fase: 'principal' as FaseRutinaEjercicio,
    pesos_series: null,
    instrucciones: ej.instrucciones,
  }));
}

/**
 * Crea una nueva rutina de biblioteca (plantilla) para el entrenador
 */
export async function crearRutinaManualAction(
  datos: DatosRutinaManual
): Promise<{ error?: string; rutinaId?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  if (!(await esEntrenador(supabase, user.id))) {
    return { error: 'Solo los entrenadores pueden crear rutinas de biblioteca' };
  }

  if (!datos.nombre?.trim()) {
    return { error: 'La rutina necesita un nombre' };
  }
  if (!datos.ejercicios || datos.ejercicios.length === 0) {
    return { error: 'Agregá al menos un ejercicio' };
  }

  const serviceClient = await createServiceClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rutinaNueva, error: errorRutina } = await (serviceClient.from('rutinas') as any)
    .insert({
      id_perfil: user.id,
      asignada_por: null,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion || null,
      objetivo: datos.objetivo || null,
      nivel: datos.nivel || null,
      dias_por_semana: datos.diasPorSemana || null,
      generada_por_ia: false,
      es_plantilla: true,
    })
    .select('id')
    .single();

  if (errorRutina || !rutinaNueva) {
    console.error('[crearRutinaManualAction] Error creando rutina:', errorRutina);
    return { error: 'No se pudo crear la rutina' };
  }

  const filas = filasDeEjercicios(rutinaNueva.id, datos.ejercicios);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: errorEjercicios } = await (serviceClient.from('rutina_ejercicios') as any).insert(filas);

  if (errorEjercicios) {
    console.error('[crearRutinaManualAction] Error guardando ejercicios:', errorEjercicios);
    return { error: 'La rutina se creó pero hubo un error guardando los ejercicios', rutinaId: rutinaNueva.id };
  }

  revalidatePath('/biblioteca');
  return { rutinaId: rutinaNueva.id };
}

/**
 * Edita una rutina de biblioteca existente (reemplaza sus ejercicios)
 */
export async function actualizarRutinaManualAction(
  idRutina: string,
  datos: DatosRutinaManual
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  if (!datos.nombre?.trim()) {
    return { error: 'La rutina necesita un nombre' };
  }
  if (!datos.ejercicios || datos.ejercicios.length === 0) {
    return { error: 'Agregá al menos un ejercicio' };
  }

  const serviceClient = await createServiceClient();

  const { data: rutinaExistente } = await serviceClient
    .from('rutinas')
    .select('id, id_perfil, es_plantilla')
    .eq('id', idRutina)
    .maybeSingle();

  const rutina = rutinaExistente as { id: string; id_perfil: string; es_plantilla: boolean } | null;

  if (!rutina || rutina.id_perfil !== user.id || !rutina.es_plantilla) {
    return { error: 'No podés editar esta rutina' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: errorUpdate } = await (serviceClient.from('rutinas') as any)
    .update({
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion || null,
      objetivo: datos.objetivo || null,
      nivel: datos.nivel || null,
      dias_por_semana: datos.diasPorSemana || null,
    })
    .eq('id', idRutina);

  if (errorUpdate) {
    console.error('[actualizarRutinaManualAction] Error actualizando rutina:', errorUpdate);
    return { error: 'No se pudo actualizar la rutina' };
  }

  await serviceClient.from('rutina_ejercicios').delete().eq('id_rutina', idRutina);

  const filas = filasDeEjercicios(idRutina, datos.ejercicios);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: errorEjercicios } = await (serviceClient.from('rutina_ejercicios') as any).insert(filas);

  if (errorEjercicios) {
    console.error('[actualizarRutinaManualAction] Error guardando ejercicios:', errorEjercicios);
    return { error: 'No se pudieron guardar los ejercicios' };
  }

  revalidatePath('/biblioteca');
  revalidatePath(`/biblioteca/${idRutina}/editar`);
  return {};
}

/**
 * Elimina una rutina de biblioteca. No afecta las copias que ya se le hayan
 * enviado a estudiantes (quedan independientes, solo pierden la referencia
 * al origen).
 */
export async function eliminarPlantillaAction(idRutina: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const serviceClient = await createServiceClient();

  const { data: rutinaData } = await serviceClient
    .from('rutinas')
    .select('id, id_perfil, es_plantilla')
    .eq('id', idRutina)
    .maybeSingle();

  const rutina = rutinaData as { id: string; id_perfil: string; es_plantilla: boolean } | null;

  if (!rutina || rutina.id_perfil !== user.id || !rutina.es_plantilla) {
    return { error: 'No podés eliminar esta rutina' };
  }

  await serviceClient.from('rutina_ejercicios').delete().eq('id_rutina', idRutina);
  const { error } = await serviceClient.from('rutinas').delete().eq('id', idRutina);

  if (error) {
    console.error('[eliminarPlantillaAction] Error eliminando:', error);
    return { error: 'No se pudo eliminar la rutina' };
  }

  revalidatePath('/biblioteca');
  return {};
}

/**
 * Envía (copia) una rutina de biblioteca a uno o varios estudiantes a la vez.
 * La plantilla original queda intacta y se puede volver a enviar cuando quiera.
 */
export async function enviarRutinaAEstudiantesAction(
  idRutinaPlantilla: string,
  idsEstudiantes: string[]
): Promise<{ error?: string; enviados?: number; fallidos?: number }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  if (!idsEstudiantes || idsEstudiantes.length === 0) {
    return { error: 'Seleccioná al menos un estudiante' };
  }

  const serviceClient = await createServiceClient();

  const { data: plantillaData } = await serviceClient
    .from('rutinas')
    .select('id, id_perfil, nombre, descripcion, objetivo, nivel, dias_por_semana, es_plantilla')
    .eq('id', idRutinaPlantilla)
    .maybeSingle();

  const plantilla = plantillaData as {
    id: string;
    id_perfil: string;
    nombre: string;
    descripcion: string | null;
    objetivo: ObjetivoTipo | null;
    nivel: NivelTipo | null;
    dias_por_semana: number | null;
    es_plantilla: boolean;
  } | null;

  if (!plantilla || plantilla.id_perfil !== user.id || !plantilla.es_plantilla) {
    return { error: 'Rutina no encontrada' };
  }

  const { data: ejerciciosPlantillaData } = await serviceClient
    .from('rutina_ejercicios')
    .select('id_ejercicio, orden, series, repeticiones, peso_sugerido_kg, descanso_segundos, fase, pesos_series, instrucciones')
    .eq('id_rutina', idRutinaPlantilla)
    .order('orden');

  const ejerciciosPlantilla = (ejerciciosPlantillaData ?? []) as Array<{
    id_ejercicio: string;
    orden: number;
    series: number;
    repeticiones: number;
    peso_sugerido_kg: number | null;
    descanso_segundos: number;
    fase: FaseRutinaEjercicio;
    pesos_series: number[] | null;
    instrucciones: string | null;
  }>;

  if (ejerciciosPlantilla.length === 0) {
    return { error: 'Esta rutina no tiene ejercicios' };
  }

  // Solo se envía a estudiantes que realmente están conectados con este entrenador
  const { data: vinculosData } = await serviceClient
    .from('entrenador_estudiante')
    .select('id_estudiante')
    .eq('id_entrenador', user.id)
    .in('id_estudiante', idsEstudiantes);

  const idsValidos = ((vinculosData ?? []) as Array<{ id_estudiante: string }>).map((v) => v.id_estudiante);

  let enviados = 0;
  let fallidos = idsEstudiantes.length - idsValidos.length;

  for (const idEstudiante of idsValidos) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: copiaData, error: errorCopia } = await (serviceClient.from('rutinas') as any)
      .insert({
        id_perfil: idEstudiante,
        asignada_por: user.id,
        nombre: plantilla.nombre,
        descripcion: plantilla.descripcion,
        objetivo: plantilla.objetivo,
        nivel: plantilla.nivel,
        dias_por_semana: plantilla.dias_por_semana,
        generada_por_ia: false,
        es_plantilla: false,
        plantilla_origen_id: plantilla.id,
      })
      .select('id')
      .single();

    const copia = copiaData as { id: string } | null;

    if (errorCopia || !copia) {
      console.error(`[enviarRutinaAEstudiantesAction] Error creando copia para ${idEstudiante}:`, errorCopia);
      fallidos++;
      continue;
    }

    const filasEjercicios = ejerciciosPlantilla.map((ej) => ({
      id_rutina: copia.id,
      id_ejercicio: ej.id_ejercicio,
      orden: ej.orden,
      series: ej.series,
      repeticiones: ej.repeticiones,
      peso_sugerido_kg: ej.peso_sugerido_kg,
      descanso_segundos: ej.descanso_segundos,
      fase: ej.fase,
      pesos_series: ej.pesos_series,
      instrucciones: ej.instrucciones,
    }));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: errorFilas } = await (serviceClient.from('rutina_ejercicios') as any).insert(filasEjercicios);

    if (errorFilas) {
      console.error(`[enviarRutinaAEstudiantesAction] Error copiando ejercicios para ${idEstudiante}:`, errorFilas);
      fallidos++;
      continue;
    }

    enviados++;
  }

  revalidatePath('/biblioteca');
  revalidatePath('/estudiantes');
  return { enviados, fallidos: fallidos > 0 ? fallidos : undefined };
}
