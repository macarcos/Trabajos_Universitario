/**
 * Servicio de gestion de suscripciones
 * Funciones para consultar y gestionar suscripciones del usuario
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import {
  cancelarSuscripcion as cancelarEnLemon,
  pausarSuscripcion as pausarEnLemon,
  reanudarSuscripcion as reanudarEnLemon,
} from './lemon-squeezy';
import type { PlanTipo } from '@/types/database.types';

interface SuscripcionActiva {
  id: string;
  plan: PlanTipo;
  planNombre: string;
  precioMensual: number;
  precioAnual: number | null;
  estado: string;
  esAnual: boolean;
  fechaInicio: string;
  fechaProximaRecarga: string;
  fechaFin: string | null;
  idExterno: string | null;
  creditos: {
    disponibles: number;
    totales: number;
    usados: number;
    porcentaje: number;
  };
  urlPortal: string | null;
}

/**
 * Obtiene la suscripcion activa del usuario
 */
// Tipos para las respuestas de suscripcion
type SuscripcionQueryResult = {
  id: string;
  estado: string;
  periodo: 'mensual' | 'anual';
  fecha_inicio: string;
  fecha_proxima_recarga: string;
  fecha_fin: string | null;
  id_externo: string | null;
  metadata: { customer_portal_url?: string } | null;
  planes: { clave: PlanTipo; nombre: string; precio_mensual: number; precio_anual: number | null; creditos_mensuales: number };
};

type CreditosQueryResult = {
  creditos_asignados: number;
  creditos_usados: number;
};

export async function obtenerSuscripcionActiva(
  usuarioId: string
): Promise<SuscripcionActiva | null> {
  const supabase = await createClient();

  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select(`
      id,
      estado,
      periodo,
      fecha_inicio,
      fecha_proxima_recarga,
      fecha_fin,
      id_externo,
      metadata,
      planes (
        clave,
        nombre,
        precio_mensual,
        precio_anual,
        creditos_mensuales
      )
    `)
    .eq('id_perfil', usuarioId)
    .in('estado', ['activa', 'pausada', 'periodo_prueba'])
    .order('creado_en', { ascending: false })
    .limit(1)
    .single();

  const suscripcion = suscripcionData as SuscripcionQueryResult | null;

  if (!suscripcion) {
    return null;
  }

  // Obtener creditos del ciclo activo de esta suscripcion
  const { data: creditosData } = await supabase
    .from('creditos_ciclo')
    .select('creditos_asignados, creditos_usados')
    .eq('id_suscripcion', suscripcion.id)
    .eq('activo', true)
    .single();

  const creditos = creditosData as CreditosQueryResult | null;

  const creditosTotales = creditos?.creditos_asignados ?? 0;
  const creditosUsados = creditos?.creditos_usados ?? 0;
  const creditosDisponibles = creditosTotales - creditosUsados;

  const plan = suscripcion.planes;
  const metadata = suscripcion.metadata;

  return {
    id: suscripcion.id,
    plan: plan.clave,
    planNombre: plan.nombre,
    precioMensual: plan.precio_mensual,
    precioAnual: plan.precio_anual,
    estado: suscripcion.estado,
    esAnual: suscripcion.periodo === 'anual',
    fechaInicio: suscripcion.fecha_inicio,
    fechaProximaRecarga: suscripcion.fecha_proxima_recarga,
    fechaFin: suscripcion.fecha_fin,
    idExterno: suscripcion.id_externo,
    creditos: {
      disponibles: creditosDisponibles,
      totales: creditosTotales,
      usados: creditosUsados,
      porcentaje: creditosTotales > 0 ? Math.round((creditosUsados / creditosTotales) * 100) : 0,
    },
    urlPortal: metadata?.customer_portal_url || null,
  };
}

/**
 * Obtiene el historial de suscripciones del usuario
 */
export async function obtenerHistorialSuscripciones(usuarioId: string) {
  const supabase = await createClient();

  const { data } = await supabase
    .from('suscripciones')
    .select(`
      id,
      estado,
      periodo,
      fecha_inicio,
      fecha_fin,
      planes (
        nombre,
        precio_mensual,
        precio_anual
      )
    `)
    .eq('id_perfil', usuarioId)
    .order('creado_en', { ascending: false });

  return data || [];
}

/**
 * Cancela la suscripcion del usuario
 */
export async function cancelarSuscripcionUsuario(
  usuarioId: string
): Promise<{ exito: boolean; error?: string }> {
  const supabase = await createClient();

  // Obtener suscripcion activa
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id, id_externo, proveedor')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as { id: string; id_externo: string | null; proveedor: string } | null;

  if (!suscripcion) {
    return { exito: false, error: 'No tienes una suscripcion activa' };
  }

  // Si es de Lemon Squeezy, cancelar alla primero
  if (suscripcion.proveedor === 'lemon_squeezy' && suscripcion.id_externo) {
    const resultado = await cancelarEnLemon(suscripcion.id_externo);
    if (!resultado.exito) {
      return resultado;
    }
  }

  // Actualizar en nuestra base de datos
  const serviceClient = await createServiceClient();

  await (serviceClient.from('suscripciones') as any)
    .update({
      estado: 'cancelada',
      fecha_fin: new Date().toISOString(),
    })
    .eq('id', suscripcion.id);

  // Log de seguridad
  await serviceClient.from('logs_seguridad').insert({
    usuario_id: usuarioId,
    evento: 'suscripcion_cancelada',
    detalles: { suscripcion_id: suscripcion.id },
  });

  return { exito: true };
}

/**
 * Pausa la suscripcion del usuario
 */
export async function pausarSuscripcionUsuario(
  usuarioId: string
): Promise<{ exito: boolean; error?: string }> {
  const supabase = await createClient();

  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id, id_externo, proveedor')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as { id: string; id_externo: string | null; proveedor: string } | null;

  if (!suscripcion) {
    return { exito: false, error: 'No tienes una suscripcion activa' };
  }

  if (suscripcion.proveedor === 'lemon_squeezy' && suscripcion.id_externo) {
    const resultado = await pausarEnLemon(suscripcion.id_externo);
    if (!resultado.exito) {
      return resultado;
    }
  }

  const serviceClient = await createServiceClient();

  await (serviceClient.from('suscripciones') as any)
    .update({ estado: 'pausada' })
    .eq('id', suscripcion.id);

  return { exito: true };
}

/**
 * Reanuda una suscripcion pausada
 */
export async function reanudarSuscripcionUsuario(
  usuarioId: string
): Promise<{ exito: boolean; error?: string }> {
  const supabase = await createClient();

  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id, id_externo, proveedor')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'pausada')
    .single();

  const suscripcion = suscripcionData as { id: string; id_externo: string | null; proveedor: string } | null;

  if (!suscripcion) {
    return { exito: false, error: 'No tienes una suscripcion pausada' };
  }

  if (suscripcion.proveedor === 'lemon_squeezy' && suscripcion.id_externo) {
    const resultado = await reanudarEnLemon(suscripcion.id_externo);
    if (!resultado.exito) {
      return resultado;
    }
  }

  const serviceClient = await createServiceClient();

  await (serviceClient.from('suscripciones') as any)
    .update({ estado: 'activa' })
    .eq('id', suscripcion.id);

  return { exito: true };
}

/**
 * Verifica si el usuario tiene un plan de pago (no gratis)
 */
export async function tienePlanPago(usuarioId: string): Promise<boolean> {
  const suscripcion = await obtenerSuscripcionActiva(usuarioId);
  return suscripcion !== null && suscripcion.plan !== 'gratis';
}

/**
 * Verifica si el usuario debe ver anuncios
 */
export async function debeVerAnuncios(usuarioId: string): Promise<boolean> {
  const suscripcion = await obtenerSuscripcionActiva(usuarioId);
  return suscripcion === null || suscripcion.plan === 'gratis';
}

/**
 * Crea una suscripcion gratuita para un nuevo usuario
 */
export async function crearSuscripcionGratis(usuarioId: string): Promise<void> {
  const supabase = await createServiceClient();

  // Obtener el plan gratis
  const { data: planGratis } = await supabase
    .from('planes')
    .select('id')
    .eq('clave', 'gratis')
    .single();

  if (!planGratis) {
    console.error('Plan gratis no encontrado en la base de datos');
    return;
  }

  // Verificar si ya tiene suscripcion
  const { data: suscripcionExistente } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa')
    .single();

  if (suscripcionExistente) {
    return; // Ya tiene suscripcion
  }

  // Crear suscripcion gratis
  await supabase.from('suscripciones').insert({
    id_perfil: usuarioId,
    id_plan: planGratis.id,
    proveedor: 'sistema',
    estado: 'activa',
    periodo: 'mensual',
    fecha_inicio: new Date().toISOString(),
    fecha_proxima_recarga: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  });
}
