/**
 * Generador de rutinas con IA
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { GeneradorRutina } from '@/components/rutinas/GeneradorRutina';
import type { Metadata } from 'next';
import type { ObjetivoTipo, NivelTipo } from '@/types/database.types';

export const metadata: Metadata = {
  title: 'Nueva Rutina | Zentiro',
};

export default async function NuevaRutinaPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Obtener perfil para valores por defecto
  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('objetivo, nivel, dias_entrenamiento')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as { objetivo: string | null; nivel: string | null; dias_entrenamiento: number | null } | null;

  // Obtener créditos disponibles (misma fuente que la barra del header:
  // suscripción activa del usuario -> ciclo de créditos activo de esa suscripción)
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', user.id)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as { id: string } | null;

  let creditos: { creditos_asignados: number; creditos_usados: number } | null = null;
  if (suscripcion) {
    const { data: creditosData } = await supabase
      .from('creditos_ciclo')
      .select('creditos_asignados, creditos_usados')
      .eq('id_suscripcion', suscripcion.id)
      .eq('activo', true)
      .single();

    creditos = creditosData as { creditos_asignados: number; creditos_usados: number } | null;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <GeneradorRutina
        objetivoInicial={(perfil?.objetivo || 'mantener') as ObjetivoTipo}
        nivelInicial={(perfil?.nivel || 'intermedio') as NivelTipo}
        diasInicial={perfil?.dias_entrenamiento || 3}
        creditosDisponibles={(creditos?.creditos_asignados ?? 0) - (creditos?.creditos_usados ?? 0)}
      />
    </div>
  );
}
