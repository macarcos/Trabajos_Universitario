'use client';

/**
 * Hooks para el chat
 * Usa las tablas reales: entrenador_estudiante (vínculo) y mensajes (mensajería directa)
 */

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { esUUIDValido } from '@/lib/validations/uuid';

/**
 * Hook para obtener el conteo de mensajes no leidos
 */
export function useMensajesNoLeidos() {
  const [conteo, setConteo] = useState(0);
  const [cargando, setCargando] = useState(true);

  const cargarConteo = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setCargando(false);
      return;
    }

    const { count } = await supabase
      .from('mensajes')
      .select('*', { count: 'exact', head: true })
      .eq('id_destinatario', user.id)
      .eq('leido', false);

    setConteo(count || 0);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargarConteo();

    const supabase = createClient();

    const channel = supabase
      .channel('mensajes-no-leidos')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mensajes',
        },
        () => {
          cargarConteo();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [cargarConteo]);

  return { conteo, cargando, recargar: cargarConteo };
}

/**
 * Hook para verificar si hay un vínculo entrenador-estudiante activo con un usuario
 * (condición para poder chatear con él)
 */
export function useVinculoExistente(otroUsuarioId: string) {
  const [existe, setExiste] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const verificar = async () => {
      if (!esUUIDValido(otroUsuarioId)) {
        setExiste(false);
        setCargando(false);
        return;
      }

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setCargando(false);
        return;
      }

      const { data } = await supabase
        .from('entrenador_estudiante')
        .select('id')
        .or(`and(id_entrenador.eq.${user.id},id_estudiante.eq.${otroUsuarioId}),and(id_entrenador.eq.${otroUsuarioId},id_estudiante.eq.${user.id})`)
        .maybeSingle();

      setExiste(!!data);
      setCargando(false);
    };

    verificar();
  }, [otroUsuarioId]);

  return { existe, cargando };
}
