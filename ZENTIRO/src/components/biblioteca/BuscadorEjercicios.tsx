'use client';

/**
 * Buscador del catálogo de ejercicios: búsqueda flexible por nombre y grupo
 * muscular (tolerante a acentos/mayúsculas), más filtro por botón de grupo.
 * El texto de búsqueda también reconoce el nombre del grupo muscular en
 * cualquiera de los dos idiomas de la UI (ej. "shoulders" o "hombros"),
 * aunque grupo_muscular siempre se guarda en español en la base. El catálogo
 * completo se carga una sola vez (viene por props) y todo el filtrado es en
 * memoria.
 */

import { useMemo, useState } from 'react';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { Ejercicio, GrupoMuscular } from '@/types/database.types';

interface BuscadorEjerciciosProps {
  catalogo: Ejercicio[];
  onAgregar: (ejercicio: Ejercicio) => void;
  yaAgregados: Set<string>;
}

const GRUPO_VALORES: GrupoMuscular[] = [
  'pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'antebrazos',
  'abdominales', 'cuadriceps', 'isquiotibiales', 'gluteos', 'pantorrillas', 'cuerpo_completo', 'cardio',
];

const TEXTOS = {
  es: {
    placeholder: 'Buscar ejercicio o grupo muscular (ej. espalda, jalón)...',
    todos: 'Todos',
    grupos: {
      pecho: 'Pecho',
      espalda: 'Espalda',
      hombros: 'Hombros',
      biceps: 'Bíceps',
      triceps: 'Tríceps',
      antebrazos: 'Antebrazos',
      abdominales: 'Abdominales',
      cuadriceps: 'Cuádriceps',
      isquiotibiales: 'Isquiotibiales',
      gluteos: 'Glúteos',
      pantorrillas: 'Pantorrillas',
      cuerpo_completo: 'Cuerpo completo',
      cardio: 'Cardio',
    } as Record<GrupoMuscular, string>,
    encontrados: (n: number) => `${n} ejercicio${n !== 1 ? 's' : ''} encontrado${n !== 1 ? 's' : ''}`,
    agregado: 'Agregado',
    agregar: '+ Agregar',
    sinResultados: 'No se encontraron ejercicios.',
  },
  en: {
    placeholder: 'Search exercise or muscle group (e.g. back, pulldown)...',
    todos: 'All',
    grupos: {
      pecho: 'Chest',
      espalda: 'Back',
      hombros: 'Shoulders',
      biceps: 'Biceps',
      triceps: 'Triceps',
      antebrazos: 'Forearms',
      abdominales: 'Abs',
      cuadriceps: 'Quads',
      isquiotibiales: 'Hamstrings',
      gluteos: 'Glutes',
      pantorrillas: 'Calves',
      cuerpo_completo: 'Full body',
      cardio: 'Cardio',
    } as Record<GrupoMuscular, string>,
    encontrados: (n: number) => `${n} exercise${n !== 1 ? 's' : ''} found`,
    agregado: 'Added',
    agregar: '+ Add',
    sinResultados: 'No exercises found.',
  },
};

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

// Etiqueta normalizada (sin acentos/mayúsculas) de cada grupo muscular en los
// dos idiomas de la UI, para que el buscador de texto encuentre un grupo sin
// importar en qué idioma escriba el usuario ni en qué idioma esté la UI
// (los ejercicios siempre guardan grupo_muscular en español en la base).
const GRUPO_ETIQUETAS_NORM: Record<GrupoMuscular, string[]> = GRUPO_VALORES.reduce(
  (acc, valor) => {
    acc[valor] = [normalizar(TEXTOS.es.grupos[valor]), normalizar(TEXTOS.en.grupos[valor])];
    return acc;
  },
  {} as Record<GrupoMuscular, string[]>
);

export function BuscadorEjercicios({ catalogo, onAgregar, yaAgregados }: BuscadorEjerciciosProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [busqueda, setBusqueda] = useState('');
  const [grupoFiltro, setGrupoFiltro] = useState<GrupoMuscular | null>(null);

  const resultados = useMemo(() => {
    const queryNorm = normalizar(busqueda);

    return catalogo.filter((ej) => {
      if (grupoFiltro && ej.grupo_muscular !== grupoFiltro) return false;
      if (!queryNorm) return true;

      const nombreNorm = normalizar(ej.nombre);
      const grupoNorm = normalizar(ej.grupo_muscular);
      const etiquetasGrupo = GRUPO_ETIQUETAS_NORM[ej.grupo_muscular as GrupoMuscular] ?? [];

      const coincideGrupo =
        grupoNorm.includes(queryNorm) ||
        queryNorm.includes(grupoNorm) ||
        etiquetasGrupo.some((etiqueta) => etiqueta.includes(queryNorm) || queryNorm.includes(etiqueta));

      return nombreNorm.includes(queryNorm) || coincideGrupo;
    });
  }, [catalogo, busqueda, grupoFiltro]);

  return (
    <div>
      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder={t.placeholder}
        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent mb-3"
      />

      <div className="flex flex-wrap gap-1.5 mb-4">
        <button
          onClick={() => setGrupoFiltro(null)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            grupoFiltro === null ? 'bg-emerald-500 text-black' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          {t.todos}
        </button>
        {GRUPO_VALORES.map((valor) => (
          <button
            key={valor}
            onClick={() => setGrupoFiltro(grupoFiltro === valor ? null : valor)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              grupoFiltro === valor ? 'bg-emerald-500 text-black' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {t.grupos[valor]}
          </button>
        ))}
      </div>

      <p className="text-xs text-gray-500 mb-2">
        {t.encontrados(resultados.length)}
      </p>

      <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
        {resultados.map((ej) => {
          const agregado = yaAgregados.has(ej.id);
          return (
            <div
              key={ej.id}
              className="flex items-center gap-3 p-2.5 bg-gray-800/50 rounded-lg"
            >
              <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                {ej.url_imagen ? (
                  <img src={ej.url_imagen} alt={ej.nombre} className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{ej.nombre}</p>
                <p className="text-xs text-gray-500">{t.grupos[ej.grupo_muscular as GrupoMuscular] ?? ej.grupo_muscular}</p>
              </div>
              <button
                onClick={() => onAgregar(ej)}
                disabled={agregado}
                className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  agregado
                    ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                    : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                }`}
              >
                {agregado ? t.agregado : t.agregar}
              </button>
            </div>
          );
        })}
        {resultados.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-6">{t.sinResultados}</p>
        )}
      </div>
    </div>
  );
}
