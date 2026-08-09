'use client';

/**
 * Vista principal del chat con realtime
 * Cada "conversación" es simplemente el otro usuario (entrenador <-> estudiante
 * conectados); no existe un id de relación/hilo separado.
 */

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ListaConversaciones } from './ListaConversaciones';
import { AreaMensajes } from './AreaMensajes';
import { InputMensaje, type ArchivoSeleccionado } from './InputMensaje';
import { useIdioma } from '@/contexts/IdiomaContext';
import {
  obtenerContactosChatAction,
  obtenerMensajesAction,
  enviarMensajeAction,
  eliminarMensajeAction,
  marcarMensajesLeidosAction,
} from '@/app/actions/chat';

const TEXTOS = {
  es: {
    mensajes: 'Mensajes',
    seleccionaConversacion: 'Selecciona una conversación',
    oIniciaNueva: 'o inicia una nueva desde el perfil de un estudiante o entrenador',
    errorSubidaArchivo: 'Error preparando la subida del archivo',
    errorSubiendo: { imagen: 'la imagen', video: 'el video', documento: 'el documento' } as const,
    errorSubiendoPrefijo: (etiqueta: string) => `Error subiendo ${etiqueta}`,
  },
  en: {
    mensajes: 'Messages',
    seleccionaConversacion: 'Select a conversation',
    oIniciaNueva: 'or start a new one from a student or trainer profile',
    errorSubidaArchivo: 'Error preparing the file upload',
    errorSubiendo: { imagen: 'the image', video: 'the video', documento: 'the document' } as const,
    errorSubiendoPrefijo: (etiqueta: string) => `Error uploading ${etiqueta}`,
  },
};

interface Conversacion {
  id: string;
  ultimoMensaje: string | null;
  ultimoMensajeEn: string | null;
  otroUsuario: {
    id: string;
    nombre: string;
    avatar?: string | null;
  };
}

type TipoMensaje = 'texto' | 'imagen' | 'video' | 'documento';

interface Mensaje {
  id: string;
  contenido: string;
  tipo: TipoMensaje;
  mediaUrl?: string | null;
  mediaNombre?: string | null;
  mediaTamanoBytes?: number | null;
  esPropio: boolean;
  creadoEn: string;
}

interface VistaChatProps {
  conversaciones: Conversacion[];
  conversacionInicial?: string;
  userId: string;
}

export function VistaChat({ conversaciones: convIniciales, conversacionInicial, userId }: VistaChatProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [conversaciones, setConversaciones] = useState<Conversacion[]>(convIniciales);
  const [conversacionActiva, setConversacionActiva] = useState<string | null>(conversacionInicial || null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cargandoMensajes, setCargandoMensajes] = useState(false);
  const [mostrarLista, setMostrarLista] = useState(!conversacionInicial);

  const conversacionSeleccionada = conversaciones.find(c => c.id === conversacionActiva);

  // Cargar mensajes cuando cambia la conversación
  useEffect(() => {
    if (!conversacionActiva) {
      setMensajes([]);
      return;
    }

    const cargarMensajes = async () => {
      setCargandoMensajes(true);
      const resultado = await obtenerMensajesAction(conversacionActiva);
      if (!resultado.error && resultado.mensajes) {
        setMensajes(resultado.mensajes);
        await marcarMensajesLeidosAction(conversacionActiva);
      }
      setCargandoMensajes(false);
    };

    cargarMensajes();
  }, [conversacionActiva]);

  // Suscripción realtime a mensajes entrantes de la conversación activa
  useEffect(() => {
    if (!conversacionActiva) return;

    const supabase = createClient();

    type MensajeRealtime = {
      id: string;
      contenido: string;
      tipo: TipoMensaje;
      media_url: string | null;
      media_nombre: string | null;
      media_tamano_bytes: number | null;
      id_remitente: string;
      id_destinatario: string;
      creado_en: string;
    };

    const channel = supabase
      .channel(`mensajes:${userId}:${conversacionActiva}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensajes',
          filter: `id_remitente=eq.${conversacionActiva}`,
        },
        (payload) => {
          const nuevo = payload.new as MensajeRealtime;
          if (nuevo.id_destinatario !== userId) return;

          setMensajes(prev => {
            if (prev.some(m => m.id === nuevo.id)) return prev;
            return [...prev, {
              id: nuevo.id,
              contenido: nuevo.contenido,
              tipo: nuevo.tipo,
              mediaUrl: nuevo.media_url,
              mediaNombre: nuevo.media_nombre,
              mediaTamanoBytes: nuevo.media_tamano_bytes,
              esPropio: false,
              creadoEn: nuevo.creado_en,
            }];
          });

          marcarMensajesLeidosAction(conversacionActiva);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversacionActiva, userId]);

  // Suscripción realtime para refrescar la lista de contactos (último mensaje / no leídos)
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`contactos-chat:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensajes',
          filter: `id_destinatario=eq.${userId}`,
        },
        async () => {
          const resultado = await obtenerContactosChatAction();
          if (!resultado.error && resultado.contactos) {
            setConversaciones(resultado.contactos as Conversacion[]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  // Enviar mensaje (texto solo, o texto + adjunto)
  const handleEnviar = useCallback(async (contenido: string, archivo?: ArchivoSeleccionado) => {
    if (!conversacionActiva || (!contenido.trim() && !archivo)) return;

    let mediaUrl: string | undefined;
    let mediaNombre: string | undefined;
    let mediaTamanoBytes: number | undefined;
    let tipo: TipoMensaje = 'texto';

    if (archivo) {
      tipo = archivo.tipo;
      mediaNombre = archivo.archivo.name;
      mediaTamanoBytes = archivo.archivo.size;

      const respuestaPrepara = await fetch('/api/chat/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: archivo.tipo,
          nombreArchivo: archivo.archivo.name,
          tipoMime: archivo.archivo.type,
          tamanoBytes: archivo.archivo.size,
        }),
      });

      if (!respuestaPrepara.ok) {
        const datosError = await respuestaPrepara.json().catch(() => null);
        throw new Error(datosError?.error || t.errorSubidaArchivo);
      }

      const datosPrepara = await respuestaPrepara.json();

      // Imagen, documento y video: los tres se suben directo a R2 con PUT
      // (el video ya no pasa por Cloudflare Stream, para no depender de un
      // servicio de video pago — pensado para clips cortos de cámara)
      const subida = await fetch(datosPrepara.uploadUrl, {
        method: 'PUT',
        body: archivo.archivo,
        headers: { 'Content-Type': archivo.archivo.type },
      });
      if (!subida.ok) {
        throw new Error(t.errorSubiendoPrefijo(t.errorSubiendo[archivo.tipo]));
      }

      mediaUrl = datosPrepara.publicUrl;
    }

    const resultado = await enviarMensajeAction({
      destinatarioId: conversacionActiva,
      contenido,
      tipo,
      mediaUrl,
      mediaNombre,
      mediaTamanoBytes,
    });

    if (resultado.error) {
      throw new Error(resultado.error);
    }

    if (resultado.mensaje) {
      setMensajes(prev => [...prev, {
        id: resultado.mensaje.id,
        contenido: resultado.mensaje.contenido,
        tipo: resultado.mensaje.tipo,
        mediaUrl: resultado.mensaje.media_url,
        mediaNombre: resultado.mensaje.media_nombre,
        mediaTamanoBytes: resultado.mensaje.media_tamano_bytes,
        esPropio: true,
        creadoEn: resultado.mensaje.creado_en,
      }]);
    }
  }, [conversacionActiva]);

  // Eliminar mensaje
  const handleEliminar = useCallback(async (id: string) => {
    const resultado = await eliminarMensajeAction(id);
    if (resultado.exito) {
      setMensajes(prev => prev.filter(m => m.id !== id));
    }
  }, []);

  // Seleccionar conversación
  const handleSeleccionar = useCallback((id: string) => {
    setConversacionActiva(id);
    setMostrarLista(false); // En móvil, ocultar lista
  }, []);

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-900">
      {/* Lista de conversaciones */}
      <div
        className={`${
          mostrarLista ? 'flex' : 'hidden md:flex'
        } w-full md:w-80 flex-col border-r border-gray-800 bg-gray-900`}
      >
        <div className="p-4 border-b border-gray-800">
          <h2 className="font-semibold text-white">{t.mensajes}</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          <ListaConversaciones
            conversaciones={conversaciones}
            conversacionActiva={conversacionActiva || undefined}
            onSeleccionar={handleSeleccionar}
          />
        </div>
      </div>

      {/* Área de chat */}
      <div
        className={`${
          mostrarLista ? 'hidden md:flex' : 'flex'
        } flex-1 flex-col`}
      >
        {conversacionActiva && conversacionSeleccionada ? (
          <>
            {/* Header del chat */}
            <div className="flex items-center gap-3 p-4 border-b border-gray-800">
              {/* Botón volver (móvil) */}
              <button
                onClick={() => setMostrarLista(true)}
                className="md:hidden p-2 text-gray-400 hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Avatar */}
              {conversacionSeleccionada.otroUsuario.avatar ? (
                <img
                  src={conversacionSeleccionada.otroUsuario.avatar}
                  alt=""
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-gray-300">
                  {conversacionSeleccionada.otroUsuario.nombre.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <p className="font-medium text-white">
                  {conversacionSeleccionada.otroUsuario.nombre}
                </p>
              </div>
            </div>

            {/* Mensajes */}
            <AreaMensajes
              mensajes={mensajes}
              otroUsuarioNombre={conversacionSeleccionada.otroUsuario.nombre}
              otroUsuarioAvatar={conversacionSeleccionada.otroUsuario.avatar}
              onEliminar={handleEliminar}
              cargando={cargandoMensajes}
            />

            {/* Input */}
            <InputMensaje
              onEnviar={handleEnviar}
              disabled={cargandoMensajes}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <svg className="w-20 h-20 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-lg">{t.seleccionaConversacion}</p>
              <p className="text-sm mt-1">{t.oIniciaNueva}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
