/**
 * Layout para la aplicación autenticada
 * Incluye verificación de auth, sidebar y header
 */

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AppShell } from '@/components/layout';
import { IdiomaProvider } from '@/contexts/IdiomaContext';
import type { ReactNode } from 'react';
import type { RolTipo, Idioma } from '@/types/database.types';

// Tipos para las consultas
type PerfilLayout = {
  nombre_completo: string | null;
  email: string;
  avatar_url: string | null;
  rol: RolTipo;
  idioma: Idioma;
  onboarding_completado: boolean;
};

type SuscripcionId = { id: string };
type CreditosLayout = { creditos_asignados: number; creditos_usados: number };

export default async function AppLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Obtener perfil y suscripcion
  const [perfilResult, suscripcionResult] = await Promise.all([
    supabase
      .from('perfiles')
      .select('nombre_completo, email, avatar_url, rol, idioma, onboarding_completado')
      .eq('id', user.id)
      .single(),
    supabase
      .from('suscripciones')
      .select('id')
      .eq('id_perfil', user.id)
      .eq('estado', 'activa')
      .single(),
  ]);

  const perfil = perfilResult.data as PerfilLayout | null;
  const suscripcion = suscripcionResult.data as SuscripcionId | null;

  // Obtener creditos del ciclo activo (requiere id de suscripcion)
  let creditos: CreditosLayout | null = null;
  if (suscripcion) {
    const { data: creditosData } = await supabase
      .from('creditos_ciclo')
      .select('creditos_asignados, creditos_usados')
      .eq('id_suscripcion', suscripcion.id)
      .eq('activo', true)
      .single();
    creditos = creditosData as CreditosLayout | null;
  }

  if (!perfil) {
    redirect('/login');
  }

  // Fuente real de verificación: Supabase Auth (user.email_confirmed_at), no la
  // columna perfiles.email_verificado.
  if (!user.email_confirmed_at) {
    redirect('/verificar-email');
  }

  // Admin slug desde env
  const adminSlug = process.env.ADMIN_ROUTE_SLUG;

  return (
    <IdiomaProvider idiomaInicial={perfil.idioma}>
      <AppShell
        usuario={{
          nombre: perfil.nombre_completo || perfil.email || 'Usuario',
          email: perfil.email,
          avatarUrl: perfil.avatar_url,
          rol: perfil.rol,
        }}
        creditos={{
          disponibles: (creditos?.creditos_asignados ?? 0) - (creditos?.creditos_usados ?? 0),
          totales: creditos?.creditos_asignados ?? 0,
        }}
        adminSlug={adminSlug}
      >
        {children}
      </AppShell>
    </IdiomaProvider>
  );
}
