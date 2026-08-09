'use server';

/**
 * Server Actions para pagos y suscripciones
 */

import { createClient } from '@/lib/supabase/server';
import {
  crearCheckout,
  obtenerSuscripcionActiva,
  cancelarSuscripcionUsuario,
  pausarSuscripcionUsuario,
  reanudarSuscripcionUsuario,
  obtenerHistorialSuscripciones,
} from '@/lib/pagos';
import type { PlanTipo } from '@/types/database.types';

/**
 * Crea una URL de checkout para suscribirse
 */
export async function crearCheckoutAction(
  plan: Exclude<PlanTipo, 'gratis'>,
  esAnual: boolean = false
) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { exito: false, error: 'No autenticado' };
  }

  if (!user.email_confirmed_at) {
    return { exito: false, error: 'Debes verificar tu email primero' };
  }

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('nombre')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as { nombre: string | null } | null;

  const resultado = await crearCheckout({
    plan,
    esAnual,
    usuarioId: user.id,
    email: user.email!,
    nombre: perfil?.nombre || undefined,
  });

  return resultado;
}

/**
 * Obtiene la suscripción activa del usuario actual
 */
export async function obtenerMiSuscripcionAction() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { suscripcion: null };
  }

  const suscripcion = await obtenerSuscripcionActiva(user.id);

  return { suscripcion };
}

/**
 * Obtiene el historial de suscripciones
 */
export async function obtenerHistorialAction() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { historial: [] };
  }

  const historial = await obtenerHistorialSuscripciones(user.id);

  return { historial };
}

/**
 * Cancela la suscripción del usuario actual
 */
export async function cancelarMiSuscripcionAction() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { exito: false, error: 'No autenticado' };
  }

  return cancelarSuscripcionUsuario(user.id);
}

/**
 * Pausa la suscripción del usuario actual
 */
export async function pausarMiSuscripcionAction() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { exito: false, error: 'No autenticado' };
  }

  return pausarSuscripcionUsuario(user.id);
}

/**
 * Reanuda la suscripción del usuario actual
 */
export async function reanudarMiSuscripcionAction() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { exito: false, error: 'No autenticado' };
  }

  return reanudarSuscripcionUsuario(user.id);
}
