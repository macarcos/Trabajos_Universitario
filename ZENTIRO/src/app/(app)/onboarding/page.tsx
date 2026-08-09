/**
 * Página de onboarding
 * Wizard de 4 pasos para configurar el perfil
 */

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { OnboardingWizard } from '@/components/onboarding';
import { completarOnboardingAction } from '@/app/actions/onboarding';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Perfil } from '@/types/database.types';

// Type definitions for Supabase query results
type PerfilOnboarding = Pick<Perfil, 'nombre_completo' | 'onboarding_completado'>;

export const metadata: Metadata = {
  title: 'Configuración inicial | Zentiro',
};

export default async function OnboardingPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('nombre_completo, onboarding_completado')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as PerfilOnboarding | null;

  // Si ya completó onboarding, ir al dashboard
  if (perfil?.onboarding_completado) {
    redirect('/dashboard');
  }

  const idioma = await obtenerIdiomaActual();
  const nombrePorDefecto = idioma === 'es' ? 'Usuario' : 'Athlete';

  return (
    <OnboardingWizard
      nombreUsuario={perfil?.nombre_completo || nombrePorDefecto}
      onCompletar={completarOnboardingAction}
    />
  );
}
