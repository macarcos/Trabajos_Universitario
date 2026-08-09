/**
 * Página de suscripción
 * Muestra planes disponibles y estado de suscripción actual
 */

import { createClient } from '@/lib/supabase/server';
import { obtenerSuscripcionActiva } from '@/lib/pagos';
import { redirect } from 'next/navigation';
import { SuscripcionClientPage } from './SuscripcionClientPage';
import type { PlanCatalogo } from '@/lib/pagos/config';

export const metadata = {
  title: 'Suscripción | Zentiro',
  description: 'Gestiona tu suscripción y elige el plan que mejor se adapte a ti',
};

export default async function SuscripcionPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [suscripcion, perfilResult, planesResult] = await Promise.all([
    obtenerSuscripcionActiva(user.id),
    supabase.from('perfiles').select('rol').eq('id', user.id).single(),
    supabase
      .from('planes')
      .select('id, clave, nombre, precio_mensual, precio_anual, creditos_mensuales, max_estudiantes, muestra_anuncios')
      .eq('activo', true),
  ]);

  const rolUsuario = (perfilResult.data as { rol: string } | null)?.rol;
  const planes = (planesResult.data ?? []) as PlanCatalogo[];

  return (
    <SuscripcionClientPage
      suscripcionInicial={suscripcion}
      esEntrenador={rolUsuario === 'entrenador'}
      planes={planes}
    />
  );
}
