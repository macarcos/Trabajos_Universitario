/**
 * Servicio de gestion de creditos para IA
 * Verifica saldo, descuenta creditos y registra consumo
 */

import { createServiceClient } from '@/lib/supabase/server';
import type { AccionIA } from '@/types/database.types';
import { CREDITOS_POR_ACCION } from './config';

// Tipos para las consultas
type PerfilVerificado = { email_verificado: boolean };
type SuscripcionId = { id: string };
type CreditosCiclo = { creditos_asignados: number; creditos_usados: number };
type CreditosCicloConId = { id: string; creditos_usados: number };
type CreditosCicloCompleto = {
  creditos_asignados: number;
  creditos_usados: number;
  tokens_reales_usados: number;
  ciclo_inicio: string;
  ciclo_fin: string;
};
type RpcVerificarCreditos = { exito: boolean; error?: string; creditos_restantes?: number };
type CreditosCicloParaConsumo = { id: string; tokens_reales_usados: number; costo_real_usd: number };

// "eventos_ia.tipo" es un enum (tipo_generacion_ia) con valores cortos, distinto de AccionIA
const TIPO_EVENTO_POR_ACCION: Record<AccionIA, 'rutina' | 'dieta' | 'ejercicio' | 'comida'> = {
  generar_rutina: 'rutina',
  generar_dieta: 'dieta',
  modificar_ejercicio: 'ejercicio',
  ajustar_comida: 'comida',
};

type VerificacionCreditos = {
  permitido: true;
  creditosDisponibles: number;
  creditosNecesarios: number;
} | {
  permitido: false;
  razon: 'sin_creditos' | 'tope_alcanzado' | 'email_no_verificado' | 'sin_suscripcion';
  mensaje: string;
};

type ResultadoDescuento = {
  exito: true;
  creditosRestantes: number;
} | {
  exito: false;
  error: string;
};

/**
 * Verifica si el usuario puede realizar una accion de IA
 */
export async function verificarCreditos(
  usuarioId: string,
  accion: AccionIA
): Promise<VerificacionCreditos> {
  const supabase = await createServiceClient();
  const creditosNecesarios = CREDITOS_POR_ACCION[accion];

  // Verificar que el usuario existe y tiene email verificado
  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('email_verificado')
    .eq('id', usuarioId)
    .single();

  const perfil = perfilData as PerfilVerificado | null;

  if (!perfil?.email_verificado) {
    return {
      permitido: false,
      razon: 'email_no_verificado',
      mensaje: 'Debes verificar tu email antes de usar la IA',
    };
  }

  // Obtener suscripcion activa del usuario
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as SuscripcionId | null;

  if (!suscripcion) {
    return {
      permitido: false,
      razon: 'sin_suscripcion',
      mensaje: 'No tienes una suscripcion activa',
    };
  }

  // Obtener creditos del ciclo activo
  const { data: creditosData } = await supabase
    .from('creditos_ciclo')
    .select('creditos_asignados, creditos_usados')
    .eq('id_suscripcion', suscripcion.id)
    .eq('activo', true)
    .single();

  const creditos = creditosData as CreditosCiclo | null;

  if (!creditos) {
    return {
      permitido: false,
      razon: 'sin_suscripcion',
      mensaje: 'No tienes creditos activos',
    };
  }

  const creditosDisponibles = creditos.creditos_asignados - creditos.creditos_usados;

  // Verificar creditos disponibles
  if (creditosDisponibles < creditosNecesarios) {
    return {
      permitido: false,
      razon: 'sin_creditos',
      mensaje: `No tienes suficientes creditos. Necesitas ${creditosNecesarios}, tienes ${creditosDisponibles}`,
    };
  }

  return {
    permitido: true,
    creditosDisponibles,
    creditosNecesarios,
  };
}

/**
 * Descuenta creditos del usuario (llamar ANTES de la llamada a IA)
 */
export async function descontarCreditos(
  usuarioId: string,
  accion: AccionIA
): Promise<ResultadoDescuento> {
  const supabase = await createServiceClient();
  const creditosNecesarios = CREDITOS_POR_ACCION[accion];

  // Usar funcion RPC para descuento atomico
  const { data: rpcData, error } = await (supabase.rpc as any)('verificar_y_descontar_creditos', {
    p_usuario_id: usuarioId,
    p_creditos_necesarios: creditosNecesarios,
  });

  if (error) {
    console.error('Error al descontar creditos:', error);
    return {
      exito: false,
      error: 'Error al procesar los creditos',
    };
  }

  const data = rpcData as RpcVerificarCreditos;

  if (!data?.exito) {
    return {
      exito: false,
      error: data?.error === 'creditos_insuficientes'
        ? 'No tienes suficientes creditos'
        : 'Error al procesar los creditos',
    };
  }

  return {
    exito: true,
    creditosRestantes: data.creditos_restantes ?? 0,
  };
}

/**
 * Registra el consumo real de tokens y costo despues de una llamada exitosa
 */
export async function registrarConsumoIA(
  usuarioId: string,
  accion: AccionIA,
  datos: {
    tokensPrompt: number;
    tokensRespuesta: number;
    tokensTotales: number;
    costoCentavos: number;
    creditosCobrados: number;
    modelo: string;
    promptSistema?: string;
    promptUsuario?: string;
    respuestaRaw?: string;
    exitoso: boolean;
    error?: string;
  }
): Promise<void> {
  const supabase = await createServiceClient();

  // Registrar en eventos_ia (auditoría de costo real: tokens de entrada/salida y USD reales
  // según precio de OpenAI; no debe romper la generación si falla)
  try {
    const { error: eventoError } = await (supabase.from('eventos_ia') as any).insert({
      id_perfil: usuarioId,
      tipo: TIPO_EVENTO_POR_ACCION[accion],
      creditos_gastados: datos.creditosCobrados,
      tokens_entrada: datos.tokensPrompt,
      tokens_salida: datos.tokensRespuesta,
      costo_usd: datos.costoCentavos / 100,
    });

    if (eventoError) {
      console.error('Error al registrar en eventos_ia:', eventoError);
    }
  } catch (eventoError) {
    console.error('Error inesperado al registrar en eventos_ia:', eventoError);
  }

  // Actualizar el acumulado del ciclo activo (best-effort, solo para las métricas que ve
  // el usuario en su panel de créditos; el descuento real de créditos ya se hizo antes,
  // de forma atómica, vía la RPC verificar_y_descontar_creditos)
  if (datos.exitoso) {
    try {
      const { data: suscripcionData } = await supabase
        .from('suscripciones')
        .select('id')
        .eq('id_perfil', usuarioId)
        .eq('estado', 'activa')
        .single();

      const suscripcion = suscripcionData as { id: string } | null;

      if (suscripcion) {
        const { data: cicloData } = await supabase
          .from('creditos_ciclo')
          .select('id, tokens_reales_usados, costo_real_usd')
          .eq('id_suscripcion', suscripcion.id)
          .eq('activo', true)
          .single();

        const ciclo = cicloData as CreditosCicloParaConsumo | null;

        if (ciclo) {
          const { error: updateError } = await (supabase.from('creditos_ciclo') as any)
            .update({
              tokens_reales_usados: (ciclo.tokens_reales_usados || 0) + datos.tokensTotales,
              costo_real_usd: Number(ciclo.costo_real_usd || 0) + datos.costoCentavos / 100,
            })
            .eq('id', ciclo.id);

          if (updateError) {
            console.error('Error al actualizar acumulado de creditos_ciclo:', updateError);
          }
        }
      }
    } catch (err) {
      console.error('Error inesperado al actualizar acumulado de creditos_ciclo:', err);
    }
  }
}

/**
 * Reembolsa creditos si la llamada a IA falla
 * Disminuye los creditos usados para devolver creditos al usuario
 */
export async function reembolsarCreditos(
  usuarioId: string,
  creditosReembolsar: number
): Promise<void> {
  const supabase = await createServiceClient();

  // Obtener suscripcion activa
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as SuscripcionId | null;

  if (!suscripcion) return;

  // Obtener creditos actuales
  const { data: creditosActualesData } = await supabase
    .from('creditos_ciclo')
    .select('id, creditos_usados')
    .eq('id_suscripcion', suscripcion.id)
    .eq('activo', true)
    .single();

  const creditosActuales = creditosActualesData as CreditosCicloConId | null;

  if (creditosActuales) {
    // Reembolsar disminuyendo los creditos usados
    const nuevosUsados = Math.max(0, creditosActuales.creditos_usados - creditosReembolsar);
    await (supabase.from('creditos_ciclo') as any)
      .update({ creditos_usados: nuevosUsados })
      .eq('id', creditosActuales.id);
  }
}

/**
 * Obtiene el estado actual de creditos de un usuario
 */
export async function obtenerEstadoCreditos(usuarioId: string) {
  const supabase = await createServiceClient();

  // Obtener suscripcion activa
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as SuscripcionId | null;

  if (!suscripcion) {
    return null;
  }

  // Obtener creditos del ciclo activo
  const { data: creditosData } = await supabase
    .from('creditos_ciclo')
    .select('creditos_asignados, creditos_usados, tokens_reales_usados, ciclo_inicio, ciclo_fin')
    .eq('id_suscripcion', suscripcion.id)
    .eq('activo', true)
    .single();

  const data = creditosData as CreditosCicloCompleto | null;

  if (!data) {
    return null;
  }

  const disponibles = data.creditos_asignados - data.creditos_usados;
  const porcentaje = data.creditos_asignados > 0
    ? Math.round((data.creditos_usados / data.creditos_asignados) * 100)
    : 0;

  return {
    disponibles,
    totales: data.creditos_asignados,
    usados: data.creditos_usados,
    porcentaje,
    tokensRealesUsados: data.tokens_reales_usados,
    fechaInicioCiclo: data.ciclo_inicio,
    fechaFinCiclo: data.ciclo_fin,
  };
}
