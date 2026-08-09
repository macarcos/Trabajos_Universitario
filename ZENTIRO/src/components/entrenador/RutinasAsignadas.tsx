'use client';

/**
 * Lista de rutinas que el/los entrenador(es) le asignaron al estudiante.
 * Vive aparte de "Mis Rutinas" (esas son solo las que el usuario genera con IA).
 */

import Link from 'next/link';
import { Card, EmptyState } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';

interface RutinaAsignada {
  id: string;
  nombre: string;
  descripcion: string | null;
  objetivo: string | null;
  creadoEn: string;
  ejerciciosCount: number;
  entrenadorNombre: string | null;
}

interface RutinasAsignadasProps {
  rutinas: RutinaAsignada[];
}

const OBJETIVO_EMOJI: Record<string, string> = {
  perder_peso: '🔥',
  ganar_musculo: '💪',
  mantener: '⚖️',
  resistencia: '🏃',
  flexibilidad: '🧘',
};

const TEXTOS = {
  es: {
    sinRutinasTitulo: 'Todavía no tenés rutinas asignadas',
    sinRutinasDesc: 'Cuando tu entrenador te envíe una rutina, va a aparecer acá',
    entrenador: 'Entrenador',
    enviadaPor: (nombre: string) => `Enviada por ${nombre}`,
    ejercicios: (n: number) => `${n} ejercicio${n === 1 ? '' : 's'}`,
    entrenar: 'Entrenar',
    verDetalle: 'Ver detalle',
    locale: 'es-ES',
  },
  en: {
    sinRutinasTitulo: "You don't have any assigned routines yet",
    sinRutinasDesc: 'When your trainer sends you a routine, it will show up here',
    entrenador: 'Trainer',
    enviadaPor: (nombre: string) => `Sent by ${nombre}`,
    ejercicios: (n: number) => `${n} exercise${n === 1 ? '' : 's'}`,
    entrenar: 'Train',
    verDetalle: 'View detail',
    locale: 'en-US',
  },
};

export function RutinasAsignadas({ rutinas }: RutinasAsignadasProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];

  if (rutinas.length === 0) {
    return (
      <Card>
        <EmptyState
          icono={
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
          titulo={t.sinRutinasTitulo}
          descripcion={t.sinRutinasDesc}
        />
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {rutinas.map((rutina) => (
        <Card key={rutina.id} className="h-full">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              {rutina.objetivo && (
                <span className="text-xl">{OBJETIVO_EMOJI[rutina.objetivo] || '🎯'}</span>
              )}
              <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                {t.entrenador}
              </span>
            </div>
          </div>

          <h3 className="text-lg font-semibold text-white mb-1">{rutina.nombre}</h3>
          {rutina.descripcion && (
            <p className="text-sm text-gray-400 line-clamp-2 mb-2">{rutina.descripcion}</p>
          )}
          {rutina.entrenadorNombre && (
            <p className="text-xs text-gray-500 mb-3">{t.enviadaPor(rutina.entrenadorNombre)}</p>
          )}

          <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
            <span>{t.ejercicios(rutina.ejerciciosCount)}</span>
            <span>{new Date(rutina.creadoEn).toLocaleDateString(t.locale)}</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/entrenar?rutina=${rutina.id}`}
              className="flex-1 text-center px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-black text-sm font-medium rounded-lg transition-colors"
            >
              {t.entrenar}
            </Link>
            <Link
              href={`/rutinas/${rutina.id}`}
              className="px-3 py-2 text-sm text-gray-300 border border-gray-700 hover:border-gray-600 rounded-lg transition-colors"
            >
              {t.verDetalle}
            </Link>
          </div>
        </Card>
      ))}
    </div>
  );
}
