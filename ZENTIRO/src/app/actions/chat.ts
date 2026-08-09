'use server';

/**
 * Server Actions para el chat
 * El chat es mensajería directa entre un entrenador y su estudiante conectado.
 * Usa las tablas reales: entrenador_estudiante (vínculo) y mensajes
 * (id, id_remitente, id_destinatario, contenido, leido, creado_en — sin
 * concepto de "relación"/hilo, sin columnas de tipo/media).
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { esUUIDValido } from '@/lib/validations/uuid';
import type { TipoMensaje } from '@/types/database.types';

type MensajeRow = {
  id: string;
  id_remitente: string;
  id_destinatario: string;
  contenido: string;
  tipo: TipoMensaje;
  media_url: string | null;
  media_nombre: string | null;
  media_tamano_bytes: number | null;
  leido: boolean;
  creado_en: string;
};

/**
 * Verifica que exista un vínculo entrenador-estudiante entre ambos usuarios
 * (en cualquier dirección). El chat solo puede existir entre gente conectada.
 */
async function existeVinculo(usuarioA: string, usuarioB: string): Promise<boolean> {
  if (!esUUIDValido(usuarioA) || !esUUIDValido(usuarioB)) {
    return false;
  }

  const serviceClient = await createServiceClient();
  const { data } = await serviceClient
    .from('entrenador_estudiante')
    .select('id')
    .or(
      `and(id_entrenador.eq.${usuarioA},id_estudiante.eq.${usuarioB}),and(id_entrenador.eq.${usuarioB},id_estudiante.eq.${usuarioA})`
    )
    .maybeSingle();

  return !!data;
}

interface EnviarMensajeParams {
  destinatarioId: string;
  contenido: string;
  tipo?: TipoMensaje;
  mediaUrl?: string;
  mediaNombre?: string;
  mediaTamanoBytes?: number;
}

/**
 * Envía un mensaje directo a otro usuario conectado (entrenador <-> estudiante).
 * Puede ser texto solo, o texto + un adjunto (imagen, video o documento) ya
 * subido a Cloudflare.
 */
export async function enviarMensajeAction(params: EnviarMensajeParams) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  const esSoloAdjunto = params.tipo && params.tipo !== 'texto' && params.mediaUrl;
  if (!params.contenido.trim() && !esSoloAdjunto) {
    return { error: 'El mensaje no puede estar vacío' };
  }

  const vinculado = await existeVinculo(user.id, params.destinatarioId);
  if (!vinculado) {
    return { error: 'No tienes una conexión activa con este usuario' };
  }

  const serviceClient = await createServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: mensaje, error } = await (serviceClient.from('mensajes') as any)
    .insert({
      id_remitente: user.id,
      id_destinatario: params.destinatarioId,
      contenido: params.contenido.trim(),
      tipo: params.tipo || 'texto',
      media_url: params.mediaUrl || null,
      media_nombre: params.mediaNombre || null,
      media_tamano_bytes: params.mediaTamanoBytes || null,
    })
    .select('id, contenido, tipo, media_url, media_nombre, media_tamano_bytes, creado_en')
    .single();

  if (error) {
    console.error('[enviarMensajeAction] Error enviando mensaje:', error);
    return { error: 'Error al enviar mensaje' };
  }

  return { mensaje };
}

/**
 * Obtiene los contactos con los que el usuario puede chatear (entrenador(es)
 * o estudiante(s) conectados vía entrenador_estudiante), con el último
 * mensaje y el conteo de no leídos de cada conversación.
 */
export async function obtenerContactosChatAction() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado', contactos: [] };
  }

  const serviceClient = await createServiceClient();

  const [comoEntrenador, comoEstudiante] = await Promise.all([
    serviceClient.from('entrenador_estudiante').select('id_estudiante').eq('id_entrenador', user.id),
    serviceClient.from('entrenador_estudiante').select('id_entrenador').eq('id_estudiante', user.id),
  ]);

  const idsContactos = [
    ...((comoEntrenador.data || []) as Array<{ id_estudiante: string }>).map((r) => r.id_estudiante),
    ...((comoEstudiante.data || []) as Array<{ id_entrenador: string }>).map((r) => r.id_entrenador),
  ];

  if (idsContactos.length === 0) {
    return { contactos: [] };
  }

  const { data: perfilesData } = await serviceClient
    .from('perfiles')
    .select('id, nombre_completo, avatar_url')
    .in('id', idsContactos);

  const perfiles = (perfilesData || []) as Array<{ id: string; nombre_completo: string | null; avatar_url: string | null }>;

  const contactosSinFiltrar = await Promise.all(
    perfiles.map(async (perfil) => {
      if (!esUUIDValido(perfil.id)) {
        return null;
      }

      const { data: mensajesData } = await serviceClient
        .from('mensajes')
        .select('contenido, tipo, media_nombre, creado_en, id_remitente, id_destinatario, leido')
        .or(
          `and(id_remitente.eq.${user.id},id_destinatario.eq.${perfil.id}),and(id_remitente.eq.${perfil.id},id_destinatario.eq.${user.id})`
        )
        .order('creado_en', { ascending: false });

      const mensajes = (mensajesData || []) as MensajeRow[];
      const ultimoMensaje = mensajes[0] || null;
      const noLeidos = mensajes.filter((m) => m.id_destinatario === user.id && !m.leido).length;

      const PREVIEW_POR_TIPO: Record<TipoMensaje, string> = {
        texto: '',
        imagen: '📷 Imagen',
        video: '🎥 Video',
        documento: '📄 Documento',
      };

      return {
        id: perfil.id,
        otroUsuario: {
          id: perfil.id,
          nombre: perfil.nombre_completo || 'Usuario',
          avatar: perfil.avatar_url,
        },
        ultimoMensaje: ultimoMensaje
          ? (ultimoMensaje.tipo !== 'texto' ? PREVIEW_POR_TIPO[ultimoMensaje.tipo] : ultimoMensaje.contenido)
          : null,
        ultimoMensajeEn: ultimoMensaje?.creado_en || null,
        noLeidos,
      };
    })
  );

  const contactos = contactosSinFiltrar.filter(
    (c): c is NonNullable<typeof c> => c !== null
  );

  contactos.sort((a, b) => {
    if (!a.ultimoMensajeEn) return 1;
    if (!b.ultimoMensajeEn) return -1;
    return new Date(b.ultimoMensajeEn).getTime() - new Date(a.ultimoMensajeEn).getTime();
  });

  return { contactos };
}

/**
 * Obtiene los mensajes intercambiados con otro usuario conectado
 */
export async function obtenerMensajesAction(otroUsuarioId: string, limite: number = 50, offset: number = 0) {
  if (!esUUIDValido(otroUsuarioId)) {
    return { error: 'Sin acceso', mensajes: [] };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado', mensajes: [] };
  }

  const vinculado = await existeVinculo(user.id, otroUsuarioId);
  if (!vinculado) {
    return { error: 'Sin acceso', mensajes: [] };
  }

  const serviceClient = await createServiceClient();
  const { data: mensajesData, error } = await serviceClient
    .from('mensajes')
    .select('id, contenido, tipo, media_url, media_nombre, media_tamano_bytes, id_remitente, id_destinatario, leido, creado_en')
    .or(
      `and(id_remitente.eq.${user.id},id_destinatario.eq.${otroUsuarioId}),and(id_remitente.eq.${otroUsuarioId},id_destinatario.eq.${user.id})`
    )
    .order('creado_en', { ascending: false })
    .range(offset, offset + limite - 1);

  if (error) {
    console.error('[obtenerMensajesAction] Error obteniendo mensajes:', error);
    return { error: 'Error al cargar mensajes', mensajes: [] };
  }

  const mensajes = (mensajesData || []) as MensajeRow[];

  return {
    mensajes: mensajes.reverse().map((m) => ({
      id: m.id,
      contenido: m.contenido,
      tipo: m.tipo,
      mediaUrl: m.media_url,
      mediaNombre: m.media_nombre,
      mediaTamanoBytes: m.media_tamano_bytes,
      leido: m.leido,
      creadoEn: m.creado_en,
      esPropio: m.id_remitente === user.id,
    })),
    userId: user.id,
  };
}

/**
 * Marca como leídos los mensajes recibidos de otro usuario
 */
export async function marcarMensajesLeidosAction(otroUsuarioId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  const serviceClient = await createServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (serviceClient.from('mensajes') as any)
    .update({ leido: true })
    .eq('id_destinatario', user.id)
    .eq('id_remitente', otroUsuarioId)
    .eq('leido', false);

  return { exito: true };
}

/**
 * Elimina un mensaje propio
 */
export async function eliminarMensajeAction(mensajeId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado' };
  }

  const serviceClient = await createServiceClient();
  const { error } = await serviceClient
    .from('mensajes')
    .delete()
    .eq('id', mensajeId)
    .eq('id_remitente', user.id);

  if (error) {
    return { error: 'Error al eliminar mensaje' };
  }

  return { exito: true };
}

/**
 * Verifica que exista conexión con otro usuario para poder iniciar un chat con él
 */
export async function obtenerOCrearConversacionAction(otroUsuarioId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'No autenticado', conversacionId: null };
  }

  const vinculado = await existeVinculo(user.id, otroUsuarioId);
  if (!vinculado) {
    return { error: 'No existe una conexión con este usuario', conversacionId: null };
  }

  return { conversacionId: otroUsuarioId };
}
