/**
 * Página de restablecimiento de contraseña
 * Se accede después de hacer clic en el enlace de recuperación
 */

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { RestablecerContrasenaForm } from '@/components/auth';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nueva contraseña | Zentiro',
  description: 'Establece tu nueva contraseña',
};

export default async function RestablecerContrasenaPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Si no hay usuario autenticado (por el token de recuperación),
  // redirigir a recuperar contraseña
  if (!user) {
    redirect('/recuperar-contrasena');
  }

  return <RestablecerContrasenaForm />;
}
