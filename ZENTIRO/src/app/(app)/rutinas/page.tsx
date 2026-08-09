/**
 * Lista de rutinas del usuario
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, EmptyState } from '@/components/ui';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mis Rutinas | Zentiro',
};

const TEXTOS = {
  es: {
    titulo: 'Mis Rutinas',
    subtitulo: 'Gestiona tus rutinas de entrenamiento',
    nuevaRutina: 'Nueva rutina',
    ia: 'IA',
    sinRutinasTitulo: 'Sin rutinas aún',
    sinRutinasDesc: 'Crea tu primera rutina de entrenamiento con ayuda de la IA. Solo necesitas describir tu objetivo.',
    crearPrimera: 'Crear mi primera rutina',
    ejercicios: (n: number) => `${n} ejercicio${n === 1 ? '' : 's'}`,
    locale: 'es-ES',
  },
  en: {
    titulo: 'My Routines',
    subtitulo: 'Manage your workout routines',
    nuevaRutina: 'New routine',
    ia: 'AI',
    sinRutinasTitulo: 'No routines yet',
    sinRutinasDesc: 'Create your first workout routine with AI. Just describe your goal.',
    crearPrimera: 'Create my first routine',
    ejercicios: (n: number) => `${n} exercise${n === 1 ? '' : 's'}`,
    locale: 'en-US',
  },
};

export default async function RutinasPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: rutinasData } = await supabase
    .from('rutinas')
    .select(`
      id,
      nombre,
      descripcion,
      objetivo,
      nivel,
      generada_por_ia,
      creado_en,
      rutina_ejercicios (count)
    `)
    .eq('id_perfil', user.id)
    .is('asignada_por', null)
    .order('creado_en', { ascending: false });

  const rutinas = rutinasData as Array<{
    id: string;
    nombre: string;
    descripcion: string | null;
    objetivo: string | null;
    nivel: string | null;
    generada_por_ia: boolean;
    creado_en: string;
    rutina_ejercicios: Array<{ count: number }>;
  }> | null;

  const objetivoEmoji: Record<string, string> = {
    perder_peso: '🔥',
    ganar_musculo: '💪',
    mantener: '⚖️',
    resistencia: '🏃',
    flexibilidad: '🧘',
  };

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
          href="/rutinas/nueva"
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-medium rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t.nuevaRutina}
        </Link>
      </div>

      {/* Lista de rutinas */}
      {!rutinas || rutinas.length === 0 ? (
        <Card>
          <EmptyState
            icono={
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            }
            titulo={t.sinRutinasTitulo}
            descripcion={t.sinRutinasDesc}
            accion={{
              label: t.crearPrimera,
              href: '/rutinas/nueva',
            }}
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rutinas.map((rutina) => {
            const ejerciciosCount = (rutina.rutina_ejercicios as { count: number }[])[0]?.count || 0;

            return (
              <Link key={rutina.id} href={`/rutinas/${rutina.id}`}>
                <Card hover className="h-full">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {rutina.objetivo && (
                        <span className="text-xl">{objetivoEmoji[rutina.objetivo] || '🎯'}</span>
                      )}
                      {rutina.generada_por_ia && (
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
                          {t.ia}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-1">{rutina.nombre}</h3>
                  {rutina.descripcion && (
                    <p className="text-sm text-gray-400 line-clamp-2 mb-3">{rutina.descripcion}</p>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{t.ejercicios(ejerciciosCount)}</span>
                    <span>{new Date(rutina.creado_en).toLocaleDateString(t.locale)}</span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
