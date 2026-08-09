'use server';

/**
 * Server Actions para el panel de administración
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { RolTipo } from '@/types/database.types';

// Tipos para las consultas
type PerfilRol = { rol: RolTipo };
type PerfilBloqueado = { bloqueado: boolean; email: string };
type PerfilRolEmail = { rol: RolTipo; email: string };
type SuscripcionId = { id: string };
type CreditosAdmin = { id: string; creditos_asignados: number; creditos_usados: number };

// Enums reales de la base (ver src/types/database.generated.ts) contra los
// que hay que validar los filtros que llegan como string plano desde la URL
// antes de usarlos en un .eq() — un valor que no matchea el enum real hace
// que Postgres devuelva error ("invalid input value for enum").
const rolFiltroSchema = z.enum(['usuario', 'entrenador', 'admin']);
const tipoEventoIAFiltroSchema = z.enum([
  'rutina',
  'cambio_ejercicio',
  'dieta',
  'ajuste_dieta',
  'ejercicio',
  'comida',
]);
const estadoSuscripcionFiltroSchema = z.enum([
  'activa',
  'cancelada',
  'vencida',
  'periodo_prueba',
  'pausada',
]);

/**
 * Valida un filtro de búsqueda contra un enum conocido. Si el valor no es
 * válido, lo trata como "sin filtro" (undefined) en vez de pasarlo a la
 * query — más seguro que dejar que Postgres lo rechace con un error de enum.
 */
function filtroValido<T extends string>(valor: string | undefined, schema: z.ZodType<T>): T | undefined {
  if (!valor) return undefined;
  const resultado = schema.safeParse(valor);
  return resultado.success ? resultado.data : undefined;
}

/**
 * Verifica que el usuario sea admin
 */
async function verificarAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'No autenticado', esAdmin: false };
  }

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as PerfilRol | null;

  if (perfil?.rol !== 'admin') {
    return { error: 'No autorizado', esAdmin: false };
  }

  return { esAdmin: true, userId: user.id };
}

/**
 * Obtiene estadísticas generales del sistema
 */
export async function obtenerEstadisticasAction() {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error };

  const supabase = await createServiceClient();

  // Obtener conteos en paralelo
  const [
    { count: totalUsuarios },
    { count: usuariosActivos },
    { count: entrenadores },
    { count: suscripcionesActivas },
    { data: creditosData },
    { data: eventosIAData },
  ] = await Promise.all([
    supabase.from('perfiles').select('*', { count: 'exact', head: true }),
    supabase.from('perfiles').select('*', { count: 'exact', head: true }).eq('onboarding_completado', true),
    supabase.from('perfiles').select('*', { count: 'exact', head: true }).eq('rol', 'entrenador'),
    supabase.from('suscripciones').select('*', { count: 'exact', head: true }).eq('estado', 'activa'),
    supabase.from('creditos_ciclo').select('creditos_usados, tokens_reales_usados'),
    supabase.from('eventos_ia').select('costo_usd, tokens_entrada, tokens_salida').gte('creado_en', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
  ]);

  // Calcular totales de créditos y tokens
  const totalCreditosUsados = (creditosData as Array<{creditos_usados: number; tokens_reales_usados: number}> || []).reduce((sum, c) => sum + (c.creditos_usados || 0), 0);

  // Calcular uso de IA del último mes
  const tokensEntrada = (eventosIAData as Array<{tokens_entrada: number; tokens_salida: number; costo_usd: number}> || []).reduce((sum, l) => sum + (l.tokens_entrada || 0), 0);
  const tokensSalida = (eventosIAData as Array<{tokens_entrada: number; tokens_salida: number; costo_usd: number}> || []).reduce((sum, l) => sum + (l.tokens_salida || 0), 0);
  // Ya viene en dólares (costo_usd), no en centavos: nada de /100 acá.
  const costoIAMes = (eventosIAData as Array<{tokens_entrada: number; tokens_salida: number; costo_usd: number}> || []).reduce((sum, l) => sum + (l.costo_usd || 0), 0);
  const totalGastoReal = costoIAMes; // Usar el costo de IA del mes como gasto real

  return {
    usuarios: {
      total: totalUsuarios || 0,
      activos: usuariosActivos || 0,
      entrenadores: entrenadores || 0,
    },
    suscripciones: {
      activas: suscripcionesActivas || 0,
    },
    creditos: {
      totalUsados: totalCreditosUsados,
      gastoRealUsd: totalGastoReal,
    },
    ia: {
      tokensEntrada,
      tokensSalida,
      costoMesUsd: costoIAMes,
      llamadasMes: eventosIAData?.length || 0,
    },
  };
}

/**
 * Saca cualquier carácter con significado especial en la sintaxis de filtro
 * de PostgREST (`,`, `(`, `)`, etc.) antes de interpolar texto libre en un
 * .or() — solo deja pasar lo razonable para buscar por email o nombre.
 */
function sanitizarBusqueda(texto: string): string {
  return texto.replace(/[^\p{L}\p{N}@ ._+-]/gu, '');
}

/**
 * Obtiene lista de usuarios con paginación y búsqueda
 */
export async function obtenerUsuariosAction(params: {
  pagina?: number;
  limite?: number;
  busqueda?: string;
  rol?: string;
}) {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error, usuarios: [], total: 0 };

  const { pagina = 1, limite = 20, busqueda, rol } = params;
  const offset = (pagina - 1) * limite;

  const supabase = await createServiceClient();

  let query = supabase
    .from('perfiles')
    .select(`
      id,
      email,
      nombre_completo,
      avatar_url,
      rol,
      onboarding_completado,
      creado_en,
      bloqueado,
      creditos:creditos_ciclo(creditos_asignados, creditos_usados)
    `, { count: 'exact' });

  if (busqueda) {
    const busquedaSegura = sanitizarBusqueda(busqueda);
    query = query.or(`email.ilike.%${busquedaSegura}%,nombre_completo.ilike.%${busquedaSegura}%`);
  }

  const rolValido = rol && rol !== 'todos' ? filtroValido(rol, rolFiltroSchema) : undefined;
  if (rolValido) {
    query = query.eq('rol', rolValido);
  }

  const { data, count, error } = await query
    .order('creado_en', { ascending: false })
    .range(offset, offset + limite - 1);

  if (error) {
    console.error('Error obteniendo usuarios:', error);
    return { error: 'Error al obtener usuarios', usuarios: [], total: 0 };
  }

  return {
    usuarios: data || [],
    total: count || 0,
    paginas: Math.ceil((count || 0) / limite),
  };
}

/**
 * Bloquea o desbloquea un usuario
 */
export async function toggleBloqueoUsuarioAction(usuarioId: string) {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error };

  const supabase = await createServiceClient();

  // Obtener estado actual
  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('bloqueado, email')
    .eq('id', usuarioId)
    .single();

  const perfil = perfilData as PerfilBloqueado | null;

  if (!perfil) {
    return { error: 'Usuario no encontrado' };
  }

  // Toggle
  const nuevoEstado = !perfil.bloqueado;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('perfiles') as any)
    .update({ bloqueado: nuevoEstado })
    .eq('id', usuarioId);

  if (error) {
    return { error: 'Error al actualizar usuario' };
  }

  // Log de seguridad
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('logs_seguridad') as any).insert({
    usuario_id: usuarioId,
    evento: nuevoEstado ? 'usuario_bloqueado' : 'usuario_desbloqueado',
    detalles: { admin_id: auth.userId, email: perfil.email },
  });

  revalidatePath('/admin');
  return { exito: true, bloqueado: nuevoEstado };
}

/**
 * Cambia el rol de un usuario
 */
export async function cambiarRolUsuarioAction(usuarioId: string, nuevoRol: string) {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error };

  if (!['usuario', 'entrenador', 'admin'].includes(nuevoRol)) {
    return { error: 'Rol inválido' };
  }

  const supabase = await createServiceClient();

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('rol, email')
    .eq('id', usuarioId)
    .single();

  const perfil = perfilData as PerfilRolEmail | null;

  if (!perfil) {
    return { error: 'Usuario no encontrado' };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('perfiles') as any)
    .update({ rol: nuevoRol })
    .eq('id', usuarioId);

  if (error) {
    return { error: 'Error al cambiar rol' };
  }

  // Log de seguridad
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('logs_seguridad') as any).insert({
    usuario_id: usuarioId,
    evento: 'cambio_rol',
    detalles: { admin_id: auth.userId, rol_anterior: perfil.rol, rol_nuevo: nuevoRol, email: perfil.email },
  });

  revalidatePath('/admin');
  return { exito: true };
}

/**
 * Ajusta créditos de un usuario
 */
export async function ajustarCreditosAction(usuarioId: string, ajuste: number, motivo: string) {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error };

  const supabase = await createServiceClient();

  // Primero obtener la suscripcion activa del usuario
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', usuarioId)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as SuscripcionId | null;

  if (!suscripcion) {
    return { error: 'Usuario sin suscripcion activa' };
  }

  // Obtener creditos del ciclo activo
  const { data: creditosData } = await supabase
    .from('creditos_ciclo')
    .select('id, creditos_asignados, creditos_usados')
    .eq('id_suscripcion', suscripcion.id)
    .eq('activo', true)
    .single();

  const creditos = creditosData as CreditosAdmin | null;

  if (!creditos) {
    return { error: 'Usuario sin registro de creditos' };
  }

  // Ajustar los créditos asignados (no los usados)
  const nuevosCreditos = Math.max(0, creditos.creditos_asignados + ajuste);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('creditos_ciclo') as any)
    .update({ creditos_asignados: nuevosCreditos })
    .eq('id', creditos.id);

  if (error) {
    return { error: 'Error al ajustar creditos' };
  }

  // Log
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('logs_seguridad') as any).insert({
    usuario_id: usuarioId,
    evento: 'ajuste_creditos_admin',
    detalles: { admin_id: auth.userId, ajuste, motivo },
  });

  revalidatePath('/admin');
  return { exito: true, nuevosCreditos };
}

/**
 * Obtiene logs de IA con paginación
 */
export async function obtenerLogsIAAction(params: {
  pagina?: number;
  limite?: number;
  tipo?: string;
}) {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error, logs: [], total: 0 };

  const { pagina = 1, limite = 50, tipo } = params;
  const offset = (pagina - 1) * limite;

  const supabase = await createServiceClient();

  let query = supabase
    .from('eventos_ia')
    .select(`
      id,
      id_perfil,
      tipo,
      tokens_entrada,
      tokens_salida,
      costo_usd,
      creado_en,
      usuario:perfiles!eventos_ia_id_perfil_fkey(email, nombre_completo)
    `, { count: 'exact' });

  const tipoValido = tipo && tipo !== 'todos' ? filtroValido(tipo, tipoEventoIAFiltroSchema) : undefined;
  if (tipoValido) {
    query = query.eq('tipo', tipoValido);
  }

  const { data, count, error } = await query
    .order('creado_en', { ascending: false })
    .range(offset, offset + limite - 1);

  if (error) {
    console.error('Error obteniendo logs IA:', error);
    return { error: 'Error al obtener logs', logs: [], total: 0 };
  }

  return {
    logs: data || [],
    total: count || 0,
    paginas: Math.ceil((count || 0) / limite),
  };
}

/**
 * Obtiene logs de seguridad con paginación
 */
export async function obtenerLogsSeguridadAction(params: {
  pagina?: number;
  limite?: number;
  tipo?: string;
}) {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error, logs: [], total: 0 };

  const { pagina = 1, limite = 50, tipo } = params;
  const offset = (pagina - 1) * limite;

  const supabase = await createServiceClient();

  let query = supabase
    .from('logs_seguridad')
    .select(`
      id,
      usuario_id,
      evento,
      ip_address,
      user_agent,
      detalles,
      creado_en,
      usuario:perfiles!logs_seguridad_usuario_id_fkey(email, nombre_completo)
    `, { count: 'exact' });

  if (tipo && tipo !== 'todos') {
    query = query.eq('evento', tipo);
  }

  const { data, count, error } = await query
    .order('creado_en', { ascending: false })
    .range(offset, offset + limite - 1);

  if (error) {
    console.error('Error obteniendo logs seguridad:', error);
    return { error: 'Error al obtener logs', logs: [], total: 0 };
  }

  return {
    logs: data || [],
    total: count || 0,
    paginas: Math.ceil((count || 0) / limite),
  };
}

/**
 * Obtiene suscripciones con paginación
 */
export async function obtenerSuscripcionesAction(params: {
  pagina?: number;
  limite?: number;
  estado?: string;
}) {
  const auth = await verificarAdmin();
  if (!auth.esAdmin) return { error: auth.error, suscripciones: [], total: 0 };

  const { pagina = 1, limite = 20, estado } = params;
  const offset = (pagina - 1) * limite;

  const supabase = await createServiceClient();

  let query = supabase
    .from('suscripciones')
    .select(`
      id,
      id_perfil,
      id_plan,
      estado,
      fecha_inicio,
      fecha_fin,
      periodo,
      creado_en,
      perfil:perfiles!suscripciones_id_perfil_fkey(email, nombre_completo),
      plan:planes!suscripciones_id_plan_fkey(nombre, precio_mensual)
    `, { count: 'exact' });

  const estadoValido = estado && estado !== 'todos' ? filtroValido(estado, estadoSuscripcionFiltroSchema) : undefined;
  if (estadoValido) {
    query = query.eq('estado', estadoValido);
  }

  const { data, count, error } = await query
    .order('creado_en', { ascending: false })
    .range(offset, offset + limite - 1);

  if (error) {
    console.error('Error obteniendo suscripciones:', error);
    return { error: 'Error al obtener suscripciones', suscripciones: [], total: 0 };
  }

  return {
    suscripciones: data || [],
    total: count || 0,
    paginas: Math.ceil((count || 0) / limite),
  };
}
