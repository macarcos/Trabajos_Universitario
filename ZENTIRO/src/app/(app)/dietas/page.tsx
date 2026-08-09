/**
 * Lista de dietas del usuario
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, EmptyState } from '@/components/ui';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Dieta } from '@/types/database.types';

// Type definitions for Supabase query results
type DietaListItem = Pick<Dieta, 'id' | 'nombre' | 'calorias_objetivo' | 'generada_por_ia' | 'creado_en'>;

export const metadata: Metadata = {
  title: 'Mis Dietas | Zentiro',
};

const TEXTOS = {
  es: {
    titulo: 'Mis Dietas',
    subtitulo: 'Gestiona tus planes de alimentación',
    nuevaDieta: 'Nueva dieta',
    ia: 'IA',
    sinDietasTitulo: 'Sin dietas aún',
    sinDietasDesc: 'Crea tu primer plan de alimentación con ayuda de la IA. Personalizado según tus objetivos y preferencias.',
    crearPrimera: 'Crear mi primera dieta',
    kcalObjetivo: (n: number) => `${n} kcal/día objetivo`,
    locale: 'es-ES',
  },
  en: {
    titulo: 'My Diets',
    subtitulo: 'Manage your meal plans',
    nuevaDieta: 'New diet',
    ia: 'AI',
    sinDietasTitulo: 'No diets yet',
    sinDietasDesc: 'Create your first meal plan with AI. Personalized to your goals and preferences.',
    crearPrimera: 'Create my first diet',
    kcalObjetivo: (n: number) => `${n} kcal/day target`,
    locale: 'en-US',
  },
};

export default async function DietasPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: dietasData } = await supabase
    .from('dietas')
    .select(`
      id,
      nombre,
      calorias_objetivo,
      generada_por_ia,
      creado_en
    `)
    .eq('id_perfil', user.id)
    .order('creado_en', { ascending: false });

  const dietas = (dietasData || []) as DietaListItem[];

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
          <p className="text-gray-400 mt-1">{t.subtitulo}</p>
        </div>
        <Link
          href="/dietas/nueva"
          className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white font-medium rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t.nuevaDieta}
        </Link>
      </div>

      {/* Lista de dietas */}
      {!dietas || dietas.length === 0 ? (
        <Card>
          <EmptyState
            icono={
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            }
            titulo={t.sinDietasTitulo}
            descripcion={t.sinDietasDesc}
            accion={{
              label: t.crearPrimera,
              href: '/dietas/nueva',
            }}
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dietas.map((dieta) => (
            <Link key={dieta.id} href={`/dietas/${dieta.id}`}>
              <Card hover className="h-full">
                <div className="flex items-start justify-between mb-3">
                  {dieta.generada_por_ia && (
                    <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded-full">
                      {t.ia}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-white mb-3">{dieta.nombre}</h3>

                {dieta.calorias_objetivo && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
                    <span className="w-2 h-2 bg-orange-400 rounded-full" />
                    {t.kcalObjetivo(dieta.calorias_objetivo)}
                  </div>
                )}

                <div className="text-sm text-gray-500">
                  {new Date(dieta.creado_en).toLocaleDateString(t.locale)}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
