'use server';

/**
 * Server Actions para el onboarding
 */

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { RolTipo, ObjetivoTipo, NivelTipo, Genero, PerfilUpdate } from '@/types/database.types';

const MENSAJES = {
  es: {
    noAutenticado: 'No autenticado',
    errorGuardar: 'Error al guardar tus datos',
  },
  en: {
    noAutenticado: 'Not authenticated',
    errorGuardar: 'Error saving your data',
  },
};

interface OnboardingData {
  rol: RolTipo;
  genero: Genero | null;
  fecha_nacimiento: string;
  peso_kg: number | null;
  altura_cm: number | null;
  objetivo: ObjetivoTipo;
  nivel: NivelTipo;
  dias_entrenamiento: number;
  restricciones_alimentarias: string[];
}

export async function completarOnboardingAction(
  datos: OnboardingData
): Promise<{ error?: string }> {
  const idioma = await obtenerIdiomaActual();
  const m = MENSAJES[idioma];
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: m.noAutenticado };
  }

  // Actualizar perfil
  const updateData: PerfilUpdate = {
    rol: datos.rol,
    genero: datos.genero,
    fecha_nacimiento: datos.fecha_nacimiento || null,
    peso_kg: datos.peso_kg,
    altura_cm: datos.altura_cm,
    objetivo: datos.objetivo,
    nivel: datos.nivel,
    dias_entrenamiento: datos.dias_entrenamiento,
    restricciones_alimentarias: datos.restricciones_alimentarias,
    onboarding_completado: true,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('perfiles') as any)
    .update(updateData)
    .eq('id', user.id);

  if (error) {
    console.error('Error actualizando perfil:', error);
    return { error: m.errorGuardar };
  }

  revalidatePath('/dashboard');
  return {};
}
