/**
 * Página de perfil del usuario
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { Card } from '@/components/ui';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Perfil, Creditos } from '@/types/database.types';

const TEXTOS = {
  es: {
    titulo: 'Mi Perfil',
    cuenta: 'Cuenta',
    email: 'Email',
    rol: 'Rol',
    miembroDesde: 'Miembro desde',
    creditos: 'Créditos',
    disponibles: 'Disponibles',
    totalCiclo: 'Total del ciclo',
    inicioCiclo: 'Inicio del ciclo',
    datosPersonales: 'Datos personales',
    nombreCompleto: 'Nombre completo',
    peso: 'Peso (kg)',
    altura: 'Altura (cm)',
    objetivo: 'Objetivo',
    seleccionar: 'Seleccionar',
    nivelExperiencia: 'Nivel de experiencia',
    diasEntrenamiento: 'Días de entrenamiento por semana',
    guardarCambios: 'Guardar cambios',
    objetivos: [
      { valor: 'perder_peso', label: 'Perder peso' },
      { valor: 'ganar_musculo', label: 'Ganar músculo' },
      { valor: 'mantener', label: 'Mantenerme' },
      { valor: 'resistencia', label: 'Resistencia' },
      { valor: 'flexibilidad', label: 'Flexibilidad' },
    ],
    niveles: [
      { valor: 'principiante', label: 'Principiante' },
      { valor: 'intermedio', label: 'Intermedio' },
      { valor: 'avanzado', label: 'Avanzado' },
    ],
    locale: 'es-ES',
  },
  en: {
    titulo: 'My Profile',
    cuenta: 'Account',
    email: 'Email',
    rol: 'Role',
    miembroDesde: 'Member since',
    creditos: 'Credits',
    disponibles: 'Available',
    totalCiclo: 'Cycle total',
    inicioCiclo: 'Cycle start',
    datosPersonales: 'Personal data',
    nombreCompleto: 'Full name',
    peso: 'Weight (kg)',
    altura: 'Height (cm)',
    objetivo: 'Goal',
    seleccionar: 'Select',
    nivelExperiencia: 'Experience level',
    diasEntrenamiento: 'Training days per week',
    guardarCambios: 'Save changes',
    objetivos: [
      { valor: 'perder_peso', label: 'Lose weight' },
      { valor: 'ganar_musculo', label: 'Build muscle' },
      { valor: 'mantener', label: 'Maintain' },
      { valor: 'resistencia', label: 'Endurance' },
      { valor: 'flexibilidad', label: 'Flexibility' },
    ],
    niveles: [
      { valor: 'principiante', label: 'Beginner' },
      { valor: 'intermedio', label: 'Intermediate' },
      { valor: 'avanzado', label: 'Advanced' },
    ],
    locale: 'en-US',
  },
};

// Type definitions for Supabase query results
type PerfilCompleto = Perfil;

type CreditosCiclo = Pick<Creditos, 'creditos_asignados' | 'creditos_usados' | 'ciclo_inicio'>;

export const metadata: Metadata = {
  title: 'Mi Perfil | Zentiro',
};

async function actualizarPerfil(formData: FormData) {
  'use server';

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return;

  await (supabase.from('perfiles') as any)
    .update({
      nombre_completo: formData.get('nombre') as string,
      peso_kg: formData.get('peso') ? Number(formData.get('peso')) : null,
      altura_cm: formData.get('altura') ? Number(formData.get('altura')) : null,
      objetivo: formData.get('objetivo') as string,
      nivel: formData.get('nivel') as string,
      dias_entrenamiento: formData.get('dias') ? Number(formData.get('dias')) : null,
    })
    .eq('id', user.id);

  revalidatePath('/perfil');
  revalidatePath('/dashboard');
}

export default async function PerfilPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as PerfilCompleto | null;

  // Créditos disponibles (misma fuente que la barra del header:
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
      .select('creditos_asignados, creditos_usados, ciclo_inicio')
      .eq('id_suscripcion', suscripcion.id)
      .eq('activo', true)
      .single();

    creditos = creditosData as CreditosCiclo | null;
  }

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">{t.titulo}</h1>

      {/* Información de cuenta */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">{t.cuenta}</h2>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-500">{t.email}</p>
            <p className="text-white">{perfil?.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">{t.rol}</p>
            <p className="text-white capitalize">{perfil?.rol}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">{t.miembroDesde}</p>
            <p className="text-white">
              {perfil?.creado_en
                ? new Date(perfil.creado_en).toLocaleDateString(t.locale, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })
                : '-'}
            </p>
          </div>
        </div>
      </Card>

      {/* Créditos */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">{t.creditos}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">{t.disponibles}</p>
            <p className="text-2xl font-bold text-emerald-400 tabular-nums">
              {(creditos?.creditos_asignados ?? 0) - (creditos?.creditos_usados ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">{t.totalCiclo}</p>
            <p className="text-2xl font-bold text-white tabular-nums">
              {creditos?.creditos_asignados ?? 0}
            </p>
          </div>
        </div>
        {creditos?.ciclo_inicio && (
          <p className="text-xs text-gray-500 mt-3">
            {t.inicioCiclo}:{' '}
            {new Date(creditos.ciclo_inicio).toLocaleDateString(t.locale)}
          </p>
        )}
      </Card>

      {/* Formulario de perfil */}
      <Card>
        <h2 className="text-lg font-semibold text-white mb-4">{t.datosPersonales}</h2>
        <form action={actualizarPerfil} className="space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t.nombreCompleto}
            </label>
            <input
              type="text"
              name="nombre"
              defaultValue={perfil?.nombre_completo || ''}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {/* Peso y altura */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t.peso}
              </label>
              <input
                type="number"
                name="peso"
                defaultValue={perfil?.peso_kg || ''}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t.altura}
              </label>
              <input
                type="number"
                name="altura"
                defaultValue={perfil?.altura_cm || ''}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Objetivo */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t.objetivo}
            </label>
            <select
              name="objetivo"
              defaultValue={perfil?.objetivo || ''}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              <option value="">{t.seleccionar}</option>
              {t.objetivos.map((obj) => (
                <option key={obj.valor} value={obj.valor}>
                  {obj.label}
                </option>
              ))}
            </select>
          </div>

          {/* Nivel */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t.nivelExperiencia}
            </label>
            <select
              name="nivel"
              defaultValue={perfil?.nivel || ''}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              <option value="">{t.seleccionar}</option>
              {t.niveles.map((niv) => (
                <option key={niv.valor} value={niv.valor}>
                  {niv.label}
                </option>
              ))}
            </select>
          </div>

          {/* Días de entrenamiento */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t.diasEntrenamiento}
            </label>
            <input
              type="number"
              name="dias"
              min="1"
              max="7"
              defaultValue={perfil?.dias_entrenamiento || ''}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-lg font-semibold text-black bg-emerald-500 hover:bg-emerald-600 transition-colors"
          >
            {t.guardarCambios}
          </button>
        </form>
      </Card>
    </div>
  );
}
