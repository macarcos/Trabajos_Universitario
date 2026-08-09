/**
 * Página de Configuración (Settings)
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ConfiguracionClientPage } from '@/components/configuracion/ConfiguracionClientPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Configuración | Zentiro',
};

export default async function ConfiguracionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return <ConfiguracionClientPage />;
}
