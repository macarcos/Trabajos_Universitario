/**
 * Generador de dietas con IA
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { GeneradorDieta } from '@/components/dietas/GeneradorDieta';
import type { Metadata } from 'next';
import type { Perfil, Creditos, Genero } from '@/types/database.types';

// Type definitions for Supabase query results
type PerfilDieta = Pick<Perfil,
  'objetivo' | 'peso_kg' | 'altura_cm' | 'genero' | 'fecha_nacimiento' | 'restricciones_alimentarias'
>;

type CreditosCiclo = Pick<Creditos, 'creditos_asignados' | 'creditos_usados'>;

export const metadata: Metadata = {
  title: 'Nueva Dieta | Zentiro',
};

// perfiles.restricciones_alimentarias es jsonb desde la migración 010 (antes
// era TEXT y Supabase lo devolvía como el string JSON literal, de ahí que
// antes hiciera falta un JSON.parse acá). La migración ya convirtió todos los
// valores existentes al aplicar el ALTER COLUMN, así que hoy siempre llega
// como array real; esto solo cubre null/vacío.
function normalizarRestricciones(valor: unknown): string[] {
  return Array.isArray(valor) ? valor : [];
}

export default async function NuevaDietaPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Obtener perfil para valores por defecto
  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('objetivo, peso_kg, altura_cm, genero, fecha_nacimiento, restricciones_alimentarias')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as PerfilDieta | null;

  // Obtener créditos disponibles (misma fuente que la barra del header:
  // suscripción activa del usuario -> ciclo de créditos activo de esa suscripción)
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select('id')
    .eq('id_perfil', user.id)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as { id: string } | null;

  let creditos: CreditosCiclo | null = null;
  if (suscripcion) {
    const { data: creditosData } = await supabase
      .from('creditos_ciclo')
      .select('creditos_asignados, creditos_usados')
      .eq('id_suscripcion', suscripcion.id)
      .eq('activo', true)
      .single();

    creditos = creditosData as CreditosCiclo | null;
  }

  // Calcular edad
  let edad: number | undefined;
  if (perfil?.fecha_nacimiento) {
    const nacimiento = new Date(perfil.fecha_nacimiento);
    const hoy = new Date();
    edad = hoy.getFullYear() - nacimiento.getFullYear();
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <GeneradorDieta
        objetivoInicial={perfil?.objetivo || 'mantener'}
        pesoInicial={perfil?.peso_kg || undefined}
        alturaInicial={perfil?.altura_cm || undefined}
        edadInicial={edad}
        // perfiles.genero es texto libre en la base (no hay un enum real
        // detrás); la app solo escribe los valores de Genero, así que el
        // cast es seguro.
        generoInicial={(perfil?.genero as Genero) || undefined}
        restriccionesIniciales={normalizarRestricciones(perfil?.restricciones_alimentarias)}
        creditosDisponibles={(creditos?.creditos_asignados ?? 0) - (creditos?.creditos_usados ?? 0)}
      />
    </div>
  );
}
