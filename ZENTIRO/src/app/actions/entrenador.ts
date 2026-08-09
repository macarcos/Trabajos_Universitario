'use server';

/**
 * Server Actions para funcionalidad de entrenador
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { RolTipo, ObjetivoTipo, NivelTipo } from '@/types/database.types';

// Tipos para las consultas
type SuscripcionConPlan = { planes: { max_estudiantes: number | null } };
type EntrenadorPorCodigo = { id: string; nombre_completo: string | null; rol: RolTipo };
type RutinaOriginal = {
  nombre: string;
  descripcion: string | null;
  objetivo: ObjetivoTipo | null;
  nivel: NivelTipo | null;
  rutina_ejercicios: Array<{
    id_ejercicio: string;
    orden: number;
    series: number;
    repeticiones: number;
    peso_sugerido_kg: number | null;
    descanso_segundos: number;
    fase: 'calentamiento' | 'principal' | 'estiramiento';
    pesos_series: number[] | null;
    instrucciones: string | null;
  }>;
};

/**
 * Termina la relación con un estudiante (el entrenador desconecta al estudiante)
 */
export async function terminarRelacionAction(
  estudianteId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  const serviceClient = await createServiceClient();

  // entrenador_estudiante es un vínculo simple (sin estados intermedios):
  // "terminar la relación" es directamente borrar la fila.
  const { error } = await serviceClient
    .from('entrenador_estudiante')
    .delete()
    .eq('id_entrenador', user.id)
    .eq('id_estudiante', estudianteId);

  if (error) {
    return { error: 'Error al terminar la relación' };
  }

  revalidatePath('/estudiantes');
  return {};
}

/**
 * El estudiante se une a un entrenador usando su código de invitación
 * (ej. "FIT-A4X9"). Crea el vínculo directo en entrenador_estudiante —
 * no hay paso de aprobación, el código en sí es la autorización.
 */
export async function unirseAEntrenadorAction(
  codigo: string
): Promise<{ error?: string; nombreEntrenador?: string }> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  const codigoNormalizado = codigo.trim().toUpperCase();
  if (!codigoNormalizado) {
    return { error: 'Ingresá un código' };
  }

  const serviceClient = await createServiceClient();

  const { data: entrenadorData } = await serviceClient
    .from('perfiles')
    .select('id, nombre_completo, rol')
    .eq('codigo_invitacion', codigoNormalizado)
    .maybeSingle();

  const entrenador = entrenadorData as EntrenadorPorCodigo | null;

  if (!entrenador || entrenador.rol !== 'entrenador') {
    return { error: 'Código inválido. Verificá que esté bien escrito.' };
  }

  if (entrenador.id === user.id) {
    return { error: 'No podés unirte a vos mismo' };
  }

  // ¿Ya está conectado con este entrenador?
  const { data: existente } = await serviceClient
    .from('entrenador_estudiante')
    .select('id')
    .eq('id_entrenador', entrenador.id)
    .eq('id_estudiante', user.id)
    .maybeSingle();

  if (existente) {
    return { error: 'Ya estás conectado con este entrenador' };
  }

  // Límite de estudiantes según el plan del entrenador
  const { data: suscripcionData } = await serviceClient
    .from('suscripciones')
    .select('planes ( max_estudiantes )')
    .eq('id_perfil', entrenador.id)
    .eq('estado', 'activa')
    .maybeSingle();

  const suscripcion = suscripcionData as SuscripcionConPlan | null;
  const maxEstudiantes = suscripcion?.planes?.max_estudiantes ?? 10;

  const { count } = await serviceClient
    .from('entrenador_estudiante')
    .select('id', { count: 'exact', head: true })
    .eq('id_entrenador', entrenador.id);

  if ((count ?? 0) >= maxEstudiantes) {
    return { error: 'Este entrenador alcanzó su límite de estudiantes' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (serviceClient.from('entrenador_estudiante') as any)
    .insert({ id_entrenador: entrenador.id, id_estudiante: user.id });

  if (error) {
    console.error('[unirseAEntrenadorAction] Error creando vínculo:', error);
    return { error: 'No se pudo completar la conexión' };
  }

  revalidatePath('/mi-entrenador');
  revalidatePath('/estudiantes');
  return { nombreEntrenador: entrenador.nombre_completo ?? 'tu entrenador' };
}

/**
 * El estudiante se desconecta de un entrenador
 */
export async function salirDeEntrenadorAction(
  idEntrenador: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  const serviceClient = await createServiceClient();

  const { error } = await serviceClient
    .from('entrenador_estudiante')
    .delete()
    .eq('id_entrenador', idEntrenador)
    .eq('id_estudiante', user.id);

  if (error) {
    return { error: 'No se pudo desconectar' };
  }

  revalidatePath('/mi-entrenador');
  return {};
}

/**
 * Crea una rutina para un estudiante
 */
export async function crearRutinaParaEstudianteAction(
  estudianteId: string,
  rutinaDataParam: {
    nombre: string;
    descripcion?: string;
    objetivo?: string;
    nivel?: string;
  }
): Promise<{ error?: string; rutinaId?: string }> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  // Verificar vínculo con el estudiante
  const { data: relacionData } = await supabase
    .from('entrenador_estudiante')
    .select('id')
    .eq('id_entrenador', user.id)
    .eq('id_estudiante', estudianteId)
    .maybeSingle();

  const relacion = relacionData as { id: string } | null;

  if (!relacion) {
    return { error: 'No tienes una relación activa con este estudiante' };
  }

  const serviceClient = await createServiceClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rutinaData, error } = await (serviceClient.from('rutinas') as any)
    .insert({
      id_perfil: estudianteId,
      asignada_por: user.id,
      nombre: rutinaDataParam.nombre,
      descripcion: rutinaDataParam.descripcion,
      objetivo: rutinaDataParam.objetivo,
      nivel: rutinaDataParam.nivel,
      generada_por_ia: false,
    })
    .select('id')
    .single();

  const rutina = rutinaData as { id: string } | null;

  if (error || !rutina) {
    return { error: 'Error al crear la rutina' };
  }

  revalidatePath(`/estudiantes/${estudianteId}`);
  return { rutinaId: rutina.id };
}

/**
 * Asigna una rutina existente a un estudiante
 */
export async function asignarRutinaAction(
  estudianteId: string,
  rutinaId: string
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  // Verificar vínculo con el estudiante
  const { data: relacionData } = await supabase
    .from('entrenador_estudiante')
    .select('id')
    .eq('id_entrenador', user.id)
    .eq('id_estudiante', estudianteId)
    .maybeSingle();

  const relacion = relacionData as { id: string } | null;

  if (!relacion) {
    return { error: 'No tienes una relación activa con este estudiante' };
  }

  // Obtener la rutina original
  const { data: rutinaOriginalData } = await supabase
    .from('rutinas')
    .select(`
      nombre,
      descripcion,
      objetivo,
      nivel,
      rutina_ejercicios (*)
    `)
    .eq('id', rutinaId)
    .single();

  const rutinaOriginal = rutinaOriginalData as RutinaOriginal | null;

  if (!rutinaOriginal) {
    return { error: 'Rutina no encontrada' };
  }

  const serviceClient = await createServiceClient();

  // Crear copia de la rutina para el estudiante
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: nuevaRutinaData, error: errorRutina } = await (serviceClient.from('rutinas') as any)
    .insert({
      id_perfil: estudianteId,
      asignada_por: user.id,
      nombre: rutinaOriginal.nombre,
      descripcion: rutinaOriginal.descripcion,
      objetivo: rutinaOriginal.objetivo,
      nivel: rutinaOriginal.nivel,
      generada_por_ia: false,
    })
    .select('id')
    .single();

  const nuevaRutina = nuevaRutinaData as { id: string } | null;

  if (errorRutina || !nuevaRutina) {
    console.error('[asignarRutinaAction] Error creando la copia de la rutina:', errorRutina);
    return { error: 'Error al asignar la rutina' };
  }

  console.log(
    `[asignarRutinaAction] Rutina ${nuevaRutina.id} creada para estudiante ${estudianteId}. Copiando ${rutinaOriginal.rutina_ejercicios?.length ?? 0} ejercicios...`
  );

  // Copiar ejercicios
  if (rutinaOriginal.rutina_ejercicios && rutinaOriginal.rutina_ejercicios.length > 0) {
    const ejerciciosCopia = rutinaOriginal.rutina_ejercicios.map((ej) => ({
      id_rutina: nuevaRutina.id,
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

    const { data: ejerciciosInsertados, error: errorEjercicios } = await (
      serviceClient.from('rutina_ejercicios') as any
    )
      .insert(ejerciciosCopia)
      .select('id');

    if (errorEjercicios) {
      console.error(
        `[asignarRutinaAction] ERROR copiando ejercicios a rutina_ejercicios para rutina ${nuevaRutina.id}:`,
        errorEjercicios
      );
    } else {
      console.log(
        `[asignarRutinaAction] OK: ${ejerciciosInsertados?.length ?? 0} ejercicios copiados a la rutina ${nuevaRutina.id}.`
      );
    }
  } else {
    console.warn(
      `[asignarRutinaAction] La rutina original ${rutinaId} no tenía ejercicios para copiar.`
    );
  }

  revalidatePath(`/estudiantes/${estudianteId}`);
  return {};
}
