/**
 * Handler de webhooks de Lemon Squeezy
 * Verifica firma HMAC y procesa eventos de suscripcion
 */

import crypto from 'crypto';
import { createServiceClient } from '@/lib/supabase/server';
import { mapearEstadoSuscripcion, type LemonWebhookEvent, type LemonSubscriptionStatus } from './config';
import type { PlanTipo } from '@/types/database.types';

// Todos los planes que dan rol de entrenador: el viejo generico (desactivado,
// se mantiene por si alguna suscripcion historica todavia lo referencia) mas
// los 3 niveles nuevos.
const PLANES_DE_ENTRENADOR: PlanTipo[] = [
  'entrenador',
  'entrenador_basico',
  'entrenador_pro',
  'entrenador_premium',
];

/**
 * Estructura del payload de webhook de Lemon Squeezy
 */
interface LemonWebhookPayload {
  meta: {
    event_name: LemonWebhookEvent;
    custom_data?: {
      user_id?: string;
    };
  };
  data: {
    id: string;
    type: string;
    attributes: {
      store_id: number;
      customer_id: number;
      order_id: number;
      product_id: number;
      variant_id: number;
      product_name: string;
      variant_name: string;
      user_name: string;
      user_email: string;
      status: LemonSubscriptionStatus;
      status_formatted: string;
      card_brand: string | null;
      card_last_four: string | null;
      pause: object | null;
      cancelled: boolean;
      trial_ends_at: string | null;
      billing_anchor: number;
      first_subscription_item: {
        id: number;
        subscription_id: number;
        price_id: number;
        quantity: number;
        is_usage_based: boolean;
        created_at: string;
        updated_at: string;
      };
      urls: {
        update_payment_method: string;
        customer_portal: string;
      };
      renews_at: string | null;
      ends_at: string | null;
      created_at: string;
      updated_at: string;
      test_mode: boolean;
    };
  };
}

/**
 * Verifica la firma HMAC del webhook
 */
export function verificarFirmaWebhook(
  payload: string,
  signature: string
): boolean {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET?.trim();

  if (!secret) {
    console.error('LEMON_SQUEEZY_WEBHOOK_SECRET no esta configurada');
    return false;
  }

  const hmac = crypto.createHmac('sha256', secret);
  const digest = hmac.update(payload).digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(digest)
  );
}

/**
 * Verifica si el webhook ya fue procesado (idempotencia)
 */
async function webhookYaProcesado(eventoId: string): Promise<boolean> {
  const supabase = await createServiceClient();

  const { data } = await supabase
    .from('webhooks_procesados')
    .select('id')
    .eq('proveedor', 'lemon_squeezy')
    .eq('evento_id', eventoId)
    .single();

  return !!data;
}

/**
 * Marca un webhook como procesado
 */
async function marcarWebhookProcesado(
  eventoId: string,
  tipoEvento: string
): Promise<void> {
  const supabase = await createServiceClient();

  await supabase.from('webhooks_procesados').insert({
    proveedor: 'lemon_squeezy',
    evento_id: eventoId,
    tipo_evento: tipoEvento,
  });
}

/**
 * Obtiene el plan basado en el variant_id
 */
function obtenerPlanDeVariant(variantId: number): { plan: PlanTipo; esAnual: boolean } | null {
  const variantStr = variantId.toString();

  const planes: Array<{ plan: Exclude<PlanTipo, 'gratis'>; tipo: 'mensual' | 'anual'; envVar: string }> = [
    { plan: 'normal', tipo: 'mensual', envVar: 'LEMON_VARIANT_NORMAL_MENSUAL' },
    { plan: 'normal', tipo: 'anual', envVar: 'LEMON_VARIANT_NORMAL_ANUAL' },
    { plan: 'pro', tipo: 'mensual', envVar: 'LEMON_VARIANT_PRO_MENSUAL' },
    { plan: 'pro', tipo: 'anual', envVar: 'LEMON_VARIANT_PRO_ANUAL' },
    { plan: 'premium', tipo: 'mensual', envVar: 'LEMON_VARIANT_PREMIUM_MENSUAL' },
    { plan: 'premium', tipo: 'anual', envVar: 'LEMON_VARIANT_PREMIUM_ANUAL' },
    { plan: 'entrenador', tipo: 'mensual', envVar: 'LEMON_VARIANT_ENTRENADOR_MENSUAL' },
    { plan: 'entrenador', tipo: 'anual', envVar: 'LEMON_VARIANT_ENTRENADOR_ANUAL' },
    { plan: 'entrenador_basico', tipo: 'mensual', envVar: 'LEMON_VARIANT_ENTRENADOR_BASICO_MENSUAL' },
    { plan: 'entrenador_basico', tipo: 'anual', envVar: 'LEMON_VARIANT_ENTRENADOR_BASICO_ANUAL' },
    { plan: 'entrenador_pro', tipo: 'mensual', envVar: 'LEMON_VARIANT_ENTRENADOR_PRO_MENSUAL' },
    { plan: 'entrenador_pro', tipo: 'anual', envVar: 'LEMON_VARIANT_ENTRENADOR_PRO_ANUAL' },
    { plan: 'entrenador_premium', tipo: 'mensual', envVar: 'LEMON_VARIANT_ENTRENADOR_PREMIUM_MENSUAL' },
    { plan: 'entrenador_premium', tipo: 'anual', envVar: 'LEMON_VARIANT_ENTRENADOR_PREMIUM_ANUAL' },
  ];

  for (const { plan, tipo, envVar } of planes) {
    if (process.env[envVar] === variantStr) {
      return { plan, esAnual: tipo === 'anual' };
    }
  }

  return null;
}

/**
 * Procesa un evento de webhook
 */
export async function procesarWebhook(
  payload: LemonWebhookPayload
): Promise<{ exito: boolean; mensaje: string }> {
  const { meta, data } = payload;
  const eventoId = `${meta.event_name}_${data.id}_${data.attributes.updated_at}`;

  // Verificar idempotencia
  if (await webhookYaProcesado(eventoId)) {
    return { exito: true, mensaje: 'Webhook ya procesado anteriormente' };
  }

  const supabase = await createServiceClient();

  // Obtener el user_id de los custom_data
  const usuarioId = meta.custom_data?.user_id;

  if (!usuarioId) {
    console.error('Webhook sin user_id en custom_data');
    await marcarWebhookProcesado(eventoId, meta.event_name);
    return { exito: false, mensaje: 'user_id no encontrado en el webhook' };
  }

  // Obtener informacion del plan
  const planInfo = obtenerPlanDeVariant(data.attributes.variant_id);

  if (!planInfo && meta.event_name === 'subscription_created') {
    console.error('Variant ID no reconocido:', data.attributes.variant_id);
    await marcarWebhookProcesado(eventoId, meta.event_name);
    return { exito: false, mensaje: 'Plan no reconocido' };
  }

  try {
    switch (meta.event_name) {
      case 'subscription_created':
      case 'subscription_updated':
      case 'subscription_resumed':
      case 'subscription_unpaused':
        await procesarSuscripcionActiva(supabase, usuarioId, data, planInfo!);
        break;

      case 'subscription_cancelled':
      case 'subscription_expired':
        await procesarSuscripcionCancelada(supabase, usuarioId, data);
        break;

      case 'subscription_paused':
        await procesarSuscripcionPausada(supabase, usuarioId, data);
        break;

      case 'subscription_payment_success':
        await procesarPagoExitoso(supabase, usuarioId, data);
        break;

      case 'subscription_payment_failed':
        await procesarPagoFallido(supabase, usuarioId, data);
        break;

      default:
        console.log('Evento no manejado:', meta.event_name);
    }

    // Marcar como procesado
    await marcarWebhookProcesado(eventoId, meta.event_name);

    // Log de seguridad
    await supabase.from('logs_seguridad').insert({
      usuario_id: usuarioId,
      evento: `webhook_${meta.event_name}`,
      detalles: {
        subscription_id: data.id,
        status: data.attributes.status,
        variant_id: data.attributes.variant_id,
      },
    });

    return { exito: true, mensaje: `Evento ${meta.event_name} procesado` };
  } catch (error) {
    console.error('Error procesando webhook:', error);
    return { exito: false, mensaje: 'Error interno procesando webhook' };
  }
}

// Tipo para plan de la DB
type PlanDbRow = { id: number; creditos_mensuales: number; tope_gasto_ia_usd: number };
type SuscripcionIdRow = { id: string };

/**
 * Procesa una suscripcion activa (nueva o actualizada)
 */
async function procesarSuscripcionActiva(
  supabase: Awaited<ReturnType<typeof createServiceClient>>,
  usuarioId: string,
  data: LemonWebhookPayload['data'],
  planInfo: { plan: PlanTipo; esAnual: boolean }
) {
  const { plan, esAnual } = planInfo;
  const attrs = data.attributes;

  // Obtener el id_plan de la base de datos
  const { data: planDbData } = await supabase
    .from('planes')
    .select('id, creditos_mensuales, tope_gasto_ia_usd')
    .eq('clave', plan)
    .single();

  const planDb = planDbData as PlanDbRow | null;

  if (!planDb) {
    throw new Error(`Plan ${plan} no encontrado en la base de datos`);
  }

  // Calcular fecha de proxima recarga
  const fechaProximaRecarga = attrs.renews_at
    ? new Date(attrs.renews_at)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  // Cancelar suscripciones anteriores del usuario
  await supabase
    .from('suscripciones')
    .update({ estado: 'cancelada' })
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa');

  // Crear nueva suscripcion
  const { data: nuevaSuscripcionData, error: errorSuscripcion } = await supabase
    .from('suscripciones')
    .insert({
      id_perfil: usuarioId,
      id_plan: planDb.id,
      proveedor: 'lemon_squeezy',
      id_externo: data.id,
      estado: mapearEstadoSuscripcion(attrs.status),
      periodo: esAnual ? 'anual' : 'mensual',
      fecha_inicio: new Date(attrs.created_at).toISOString(),
      fecha_proxima_recarga: fechaProximaRecarga.toISOString(),
      metadata: {
        variant_id: attrs.variant_id,
        customer_id: attrs.customer_id,
        product_name: attrs.product_name,
        variant_name: attrs.variant_name,
        customer_portal_url: attrs.urls.customer_portal,
      },
    })
    .select('id')
    .single();

  const nuevaSuscripcion = nuevaSuscripcionData as SuscripcionIdRow | null;

  if (errorSuscripcion || !nuevaSuscripcion) {
    throw new Error('Error creando suscripcion: ' + errorSuscripcion?.message);
  }

  // Crear ciclo de creditos para esta suscripcion
  const ahora = new Date();
  const finCiclo = new Date(ahora);
  finCiclo.setMonth(finCiclo.getMonth() + 1);

  await supabase.from('creditos_ciclo').insert({
    id_suscripcion: nuevaSuscripcion.id,
    creditos_asignados: planDb.creditos_mensuales,
    creditos_usados: 0,
    tokens_reales_usados: 0,
    costo_real_usd: 0,
    ciclo_inicio: ahora.toISOString(),
    ciclo_fin: finCiclo.toISOString(),
    activo: true,
  });

  // Actualizar rol si es cualquiera de los planes de entrenador (el viejo
  // generico + los 3 niveles nuevos)
  if (PLANES_DE_ENTRENADOR.includes(plan)) {
    await supabase
      .from('perfiles')
      .update({ rol: 'entrenador' })
      .eq('id', usuarioId);
  }
}

// Tipo para plan gratis
type PlanGratisRow = { id: number; creditos_mensuales: number };

/**
 * Procesa una suscripcion cancelada o expirada
 */
async function procesarSuscripcionCancelada(
  supabase: Awaited<ReturnType<typeof createServiceClient>>,
  usuarioId: string,
  data: LemonWebhookPayload['data']
) {
  const attrs = data.attributes;

  // Actualizar estado de la suscripcion
  const { data: suscripcionActualizadaData } = await supabase
    .from('suscripciones')
    .update({
      estado: mapearEstadoSuscripcion(attrs.status),
      fecha_fin: attrs.ends_at ? new Date(attrs.ends_at).toISOString() : new Date().toISOString(),
    })
    .eq('id_perfil', usuarioId)
    .eq('id_externo', data.id)
    .select('id')
    .single();

  const suscripcionActualizada = suscripcionActualizadaData as SuscripcionIdRow | null;

  // Desactivar ciclo de creditos actual
  if (suscripcionActualizada) {
    await supabase
      .from('creditos_ciclo')
      .update({ activo: false })
      .eq('id_suscripcion', suscripcionActualizada.id);
  }

  // Degradar a plan gratis
  const { data: planGratisData } = await supabase
    .from('planes')
    .select('id, creditos_mensuales')
    .eq('clave', 'gratis')
    .single();

  const planGratis = planGratisData as PlanGratisRow | null;

  if (planGratis) {
    // Crear suscripcion gratis
    const { data: suscripcionGratisData } = await supabase
      .from('suscripciones')
      .insert({
        id_perfil: usuarioId,
        id_plan: planGratis.id,
        proveedor: 'sistema',
        estado: 'activa',
        periodo: 'mensual',
        fecha_inicio: new Date().toISOString(),
        fecha_proxima_recarga: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select('id')
      .single();

    const suscripcionGratis = suscripcionGratisData as SuscripcionIdRow | null;

    // Crear ciclo de creditos gratis
    if (suscripcionGratis) {
      const ahora = new Date();
      const finCiclo = new Date(ahora);
      finCiclo.setMonth(finCiclo.getMonth() + 1);

      await supabase.from('creditos_ciclo').insert({
        id_suscripcion: suscripcionGratis.id,
        creditos_asignados: planGratis.creditos_mensuales,
        creditos_usados: 0,
        tokens_reales_usados: 0,
        costo_real_usd: 0,
        ciclo_inicio: ahora.toISOString(),
        ciclo_fin: finCiclo.toISOString(),
        activo: true,
      });
    }
  }
}

// Tipo para suscripcion con plan
type SuscripcionConPlanRow = { id: string; id_plan: number; planes: { creditos_mensuales: number } };

/**
 * Procesa una suscripcion pausada
 */
async function procesarSuscripcionPausada(
  supabase: Awaited<ReturnType<typeof createServiceClient>>,
  usuarioId: string,
  data: LemonWebhookPayload['data']
) {
  await supabase
    .from('suscripciones')
    .update({ estado: 'pausada' })
    .eq('id_perfil', usuarioId)
    .eq('id_externo', data.id);
}

/**
 * Procesa un pago exitoso (renovacion)
 */
async function procesarPagoExitoso(
  supabase: Awaited<ReturnType<typeof createServiceClient>>,
  usuarioId: string,
  data: LemonWebhookPayload['data']
) {
  const attrs = data.attributes;

  // Actualizar fecha de proxima recarga
  const fechaProximaRecarga = attrs.renews_at
    ? new Date(attrs.renews_at)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .update({
      estado: 'activa',
      fecha_proxima_recarga: fechaProximaRecarga.toISOString(),
    })
    .eq('id_perfil', usuarioId)
    .eq('id_externo', data.id)
    .select('id, id_plan, planes(creditos_mensuales)')
    .single();

  const suscripcion = suscripcionData as SuscripcionConPlanRow | null;

  if (suscripcion?.planes) {
    const plan = suscripcion.planes;

    // Desactivar ciclo anterior
    await supabase
      .from('creditos_ciclo')
      .update({ activo: false })
      .eq('id_suscripcion', suscripcion.id);

    // Crear nuevo ciclo de creditos
    const ahora = new Date();
    const finCiclo = new Date(ahora);
    finCiclo.setMonth(finCiclo.getMonth() + 1);

    await supabase.from('creditos_ciclo').insert({
      id_suscripcion: suscripcion.id,
      creditos_asignados: plan.creditos_mensuales,
      creditos_usados: 0,
      tokens_reales_usados: 0,
      costo_real_usd: 0,
      ciclo_inicio: ahora.toISOString(),
      ciclo_fin: finCiclo.toISOString(),
      activo: true,
    });
  }
}

/**
 * Procesa un pago fallido
 */
async function procesarPagoFallido(
  supabase: Awaited<ReturnType<typeof createServiceClient>>,
  usuarioId: string,
  data: LemonWebhookPayload['data']
) {
  await supabase
    .from('suscripciones')
    .update({ estado: 'periodo_prueba' })
    .eq('id_perfil', usuarioId)
    .eq('id_externo', data.id);
}
