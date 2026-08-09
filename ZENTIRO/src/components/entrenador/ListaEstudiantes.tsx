'use client';

/**
 * Lista de estudiantes del entrenador
 */

import Link from 'next/link';
import { Card } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { ObjetivoTipo, NivelTipo } from '@/types/database.types';

interface Estudiante {
  id: string;
  nombre_completo: string | null;
  email: string | null;
  avatar_url: string | null;
  objetivo: ObjetivoTipo | null;
  // perfiles.nivel es texto libre en la base (no hay un enum real detrás,
  // a diferencia de objetivo); se acota a NivelTipo al usarlo más abajo.
  nivel: string | null;
}

interface RelacionEstudiante {
  id: string;
  creado_en: string;
  estudiante: Estudiante;
}

interface ListaEstudiantesProps {
  estudiantes: RelacionEstudiante[];
}

const objetivoEmoji: Record<ObjetivoTipo, string> = {
  perder_peso: '🔥',
  perder_grasa: '🥵',
  ganar_musculo: '💪',
  recomposicion: '🔄',
  mantener: '⚖️',
  resistencia: '🏃',
  flexibilidad: '🧘',
};

const TEXTOS = {
  es: {
    nivel: {
      principiante: 'Principiante',
      intermedio: 'Intermedio',
      avanzado: 'Avanzado',
    } as Record<NivelTipo, string>,
    sinNombre: 'Sin nombre',
    sinEmail: 'Sin email',
  },
  en: {
    nivel: {
      principiante: 'Beginner',
      intermedio: 'Intermediate',
      avanzado: 'Advanced',
    } as Record<NivelTipo, string>,
    sinNombre: 'No name',
    sinEmail: 'No email',
  },
};

export function ListaEstudiantes({ estudiantes }: ListaEstudiantesProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {estudiantes.map((rel) => {
        const est = rel.estudiante as Estudiante;
        const iniciales = (est.nombre_completo || est.email || 'Usuario')
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);

        return (
          <Link key={rel.id} href={`/estudiantes/${est.id}`}>
            <Card hover className="h-full">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                {est.avatar_url ? (
                  <img
                    src={est.avatar_url}
                    alt=""
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-semibold">
                    {iniciales}
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">
                    {est.nombre_completo || t.sinNombre}
                  </h3>
                  <p className="text-sm text-gray-500 truncate">{est.email || t.sinEmail}</p>

                  {/* Tags */}
                  <div className="flex items-center gap-2 mt-2">
                    {est.objetivo && (
                      <span className="text-sm">
                        {objetivoEmoji[est.objetivo]}
                      </span>
                    )}
                    {est.nivel && (
                      <span className="px-2 py-0.5 bg-gray-800 text-gray-400 text-xs rounded-full">
                        {t.nivel[est.nivel as NivelTipo]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Flecha */}
                <svg className="w-5 h-5 text-gray-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
