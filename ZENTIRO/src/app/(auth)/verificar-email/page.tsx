/**
 * Página de verificación de email pendiente
 */

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { VerificarEmail } from '@/components/auth';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verificar email | Zentiro',
  description: 'Verifica tu dirección de email para activar tu cuenta',
};

export default async function VerificarEmailPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Si no hay usuario, redirigir a login
  if (!user) {
    redirect('/login');
  }

  // Fuente real de verificación: Supabase Auth (user.email_confirmed_at), no la
  // columna perfiles.email_verificado (puede quedar desactualizada según el
  // flujo de confirmación usado — era la causa del loop "verifica tu email").
  const emailVerificado = user.email_confirmed_at != null;

  // Si ya está verificado, redirigir a dashboard u onboarding
  if (emailVerificado) {
    const { data: perfilCompletoData } = await supabase
      .from('perfiles')
      .select('onboarding_completado')
      .eq('id', user.id)
      .single();

    const perfilCompleto = perfilCompletoData as { onboarding_completado: boolean } | null;

    if (perfilCompleto?.onboarding_completado) {
      redirect('/dashboard');
    } else {
      redirect('/onboarding');
    }
  }

  return <VerificarEmail />;
}
