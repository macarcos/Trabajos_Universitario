/**
 * Crear una nueva rutina manual para la biblioteca del entrenador
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ConstructorRutina } from '@/components/biblioteca';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Ejercicio, RolTipo } from '@/types/database.types';

type PerfilRol = { rol: RolTipo };

export const metadata: Metadata = {
  title: 'Nueva Rutina | Zentiro',
};

const TEXTOS = {
  es: {
    miBiblioteca: 'Mi biblioteca',
    titulo: 'Nueva Rutina',
    subtitulo: 'Armala una vez, envíala a quien quieras cuando quieras',
  },
  en: {
    miBiblioteca: 'My library',
    titulo: 'New Routine',
    subtitulo: 'Build it once, send it to anyone whenever you want',
  },
};

export default async function NuevaRutinaBibliotecaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: perfilData } = await supabase.from('perfiles').select('rol').eq('id', user.id).single();
  if ((perfilData as PerfilRol | null)?.rol !== 'entrenador') {
    redirect('/dashboard');
  }

  const serviceClient = await createServiceClient();
  const { data: catalogoData } = await serviceClient
    .from('ejercicios')
    .select('*')
    .order('nombre');

  const catalogo = (catalogoData ?? []) as Ejercicio[];
  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <Link
          href="/biblioteca"
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.miBiblioteca}
        </Link>
        <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
        <p className="text-gray-400 mt-1">{t.subtitulo}</p>
      </div>

      <ConstructorRutina catalogo={catalogo} />
    </div>
  );
}
