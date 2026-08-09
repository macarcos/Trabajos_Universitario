'use client';

/**
 * Constructor de rutinas manuales para la biblioteca del entrenador: elige
 * ejercicios del catálogo, define series/reps/peso/descanso, ordena, y guarda.
 * Se usa tanto para crear como para editar (con initialData).
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui';
import { BuscadorEjercicios } from './BuscadorEjercicios';
import { crearRutinaManualAction, actualizarRutinaManualAction } from '@/app/actions/biblioteca';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { Ejercicio, ObjetivoTipo, NivelTipo, GrupoMuscular } from '@/types/database.types';

interface EjercicioEnConstruccion {
  idEjercicio: string;
  nombre: string;
  grupoMuscular: string;
  urlImagen: string | null;
  series: number;
  repeticiones: number;
  pesoSugeridoKg: number | null;
  descansoSegundos: number;
  instrucciones: string | null;
}

interface ConstructorRutinaProps {
  catalogo: Ejercicio[];
  rutinaIdParaEditar?: string;
  datosIniciales?: {
    nombre: string;
    descripcion: string | null;
    objetivo: ObjetivoTipo | null;
    nivel: NivelTipo | null;
    diasPorSemana: number | null;
    ejercicios: EjercicioEnConstruccion[];
  };
}

const OBJETIVO_VALORES: ObjetivoTipo[] = ['ganar_musculo', 'perder_peso', 'mantener', 'resistencia', 'flexibilidad'];
const NIVEL_VALORES: NivelTipo[] = ['principiante', 'intermedio', 'avanzado'];

const TEXTOS = {
  es: {
    objetivo: {
      ganar_musculo: '💪 Ganar músculo',
      perder_peso: '🔥 Perder peso',
      mantener: '⚖️ Mantener',
      resistencia: '🏃 Resistencia',
      flexibilidad: '🧘 Flexibilidad',
    } as Partial<Record<ObjetivoTipo, string>>,
    nivel: {
      principiante: 'Principiante',
      intermedio: 'Intermedio',
      avanzado: 'Avanzado',
    } as Record<NivelTipo, string>,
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
    nombreLabel: 'Nombre de la rutina',
    nombrePlaceholder: 'Ej. Espalda y bíceps - Intermedio',
    descripcionLabel: 'Descripción (opcional)',
    objetivoLabel: 'Objetivo',
    nivelLabel: 'Nivel',
    sinEspecificar: 'Sin especificar',
    diasLabel: 'Días por semana',
    catalogoTitulo: 'Catálogo de ejercicios',
    ejerciciosTitulo: 'Ejercicios de la rutina',
    sinEjercicios: 'Agregá ejercicios desde el catálogo de la izquierda.',
    subir: 'Subir',
    bajar: 'Bajar',
    quitar: 'Quitar',
    series: 'Series',
    reps: 'Reps',
    pesoKg: 'Peso (kg)',
    descSeg: 'Desc. (s)',
    errorNombre: 'Ponele un nombre a la rutina',
    errorEjercicios: 'Agregá al menos un ejercicio',
    guardando: 'Guardando...',
    guardarCambios: 'Guardar cambios',
    guardarBiblioteca: 'Guardar en mi biblioteca',
  },
  en: {
    objetivo: {
      ganar_musculo: '💪 Build muscle',
      perder_peso: '🔥 Lose weight',
      mantener: '⚖️ Maintain',
      resistencia: '🏃 Endurance',
      flexibilidad: '🧘 Flexibility',
    } as Partial<Record<ObjetivoTipo, string>>,
    nivel: {
      principiante: 'Beginner',
      intermedio: 'Intermediate',
      avanzado: 'Advanced',
    } as Record<NivelTipo, string>,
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
    nombreLabel: 'Routine name',
    nombrePlaceholder: 'E.g. Back and biceps - Intermediate',
    descripcionLabel: 'Description (optional)',
    objetivoLabel: 'Goal',
    nivelLabel: 'Level',
    sinEspecificar: 'Not specified',
    diasLabel: 'Days per week',
    catalogoTitulo: 'Exercise catalog',
    ejerciciosTitulo: 'Routine exercises',
    sinEjercicios: 'Add exercises from the catalog on the left.',
    subir: 'Move up',
    bajar: 'Move down',
    quitar: 'Remove',
    series: 'Sets',
    reps: 'Reps',
    pesoKg: 'Weight (kg)',
    descSeg: 'Rest (s)',
    errorNombre: 'Give the routine a name',
    errorEjercicios: 'Add at least one exercise',
    guardando: 'Saving...',
    guardarCambios: 'Save changes',
    guardarBiblioteca: 'Save to my library',
  },
};

export function ConstructorRutina({ catalogo, rutinaIdParaEditar, datosIniciales }: ConstructorRutinaProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [nombre, setNombre] = useState(datosIniciales?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(datosIniciales?.descripcion ?? '');
  const [objetivo, setObjetivo] = useState<ObjetivoTipo | undefined>(datosIniciales?.objetivo ?? undefined);
  const [nivel, setNivel] = useState<NivelTipo | undefined>(datosIniciales?.nivel ?? undefined);
  const [diasPorSemana, setDiasPorSemana] = useState(datosIniciales?.diasPorSemana ?? 4);
  const [ejercicios, setEjercicios] = useState<EjercicioEnConstruccion[]>(datosIniciales?.ejercicios ?? []);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const yaAgregados = new Set(ejercicios.map((e) => e.idEjercicio));

  const handleAgregar = (ej: Ejercicio) => {
    setEjercicios((prev) => [
      ...prev,
      {
        idEjercicio: ej.id,
        nombre: ej.nombre,
        grupoMuscular: ej.grupo_muscular,
        urlImagen: ej.url_imagen,
        series: 3,
        repeticiones: 10,
        pesoSugeridoKg: null,
        descansoSegundos: 60,
        instrucciones: ej.instrucciones,
      },
    ]);
  };

  const handleQuitar = (idEjercicio: string) => {
    setEjercicios((prev) => prev.filter((e) => e.idEjercicio !== idEjercicio));
  };

  const handleMover = (index: number, direccion: -1 | 1) => {
    setEjercicios((prev) => {
      const nuevo = [...prev];
      const destino = index + direccion;
      if (destino < 0 || destino >= nuevo.length) return prev;
      const actual = nuevo[index];
      const otro = nuevo[destino];
      if (!actual || !otro) return prev;
      nuevo[index] = otro;
      nuevo[destino] = actual;
      return nuevo;
    });
  };

  const actualizarCampo = <K extends keyof EjercicioEnConstruccion>(
    idEjercicio: string,
    campo: K,
    valor: EjercicioEnConstruccion[K]
  ) => {
    setEjercicios((prev) =>
      prev.map((e) => (e.idEjercicio === idEjercicio ? { ...e, [campo]: valor } : e))
    );
  };

  const handleGuardar = async () => {
    setError(null);

    if (!nombre.trim()) {
      setError(t.errorNombre);
      return;
    }
    if (ejercicios.length === 0) {
      setError(t.errorEjercicios);
      return;
    }

    setGuardando(true);

    const datos = {
      nombre,
      descripcion: descripcion || undefined,
      objetivo,
      nivel,
      diasPorSemana,
      ejercicios: ejercicios.map((e, i) => ({
        idEjercicio: e.idEjercicio,
        orden: i,
        series: e.series,
        repeticiones: e.repeticiones,
        pesoSugeridoKg: e.pesoSugeridoKg,
        descansoSegundos: e.descansoSegundos,
        instrucciones: e.instrucciones,
      })),
    };

    const resultado = rutinaIdParaEditar
      ? await actualizarRutinaManualAction(rutinaIdParaEditar, datos)
      : await crearRutinaManualAction(datos);

    if (resultado.error) {
      setError(resultado.error);
      setGuardando(false);
      return;
    }

    router.push('/biblioteca');
    router.refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Columna izquierda: datos generales + buscador */}
      <div className="space-y-4">
        <Card>
          <label className="block text-sm font-medium text-gray-300 mb-2">{t.nombreLabel}</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder={t.nombrePlaceholder}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent mb-4"
          />

          <label className="block text-sm font-medium text-gray-300 mb-2">{t.descripcionLabel}</label>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={2}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none mb-4"
          />

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.objetivoLabel}</label>
              <select
                value={objetivo ?? ''}
                onChange={(e) => setObjetivo((e.target.value || undefined) as ObjetivoTipo | undefined)}
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
              >
                <option value="">{t.sinEspecificar}</option>
                {OBJETIVO_VALORES.map((valor) => (
                  <option key={valor} value={valor}>{t.objetivo[valor]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.nivelLabel}</label>
              <select
                value={nivel ?? ''}
                onChange={(e) => setNivel((e.target.value || undefined) as NivelTipo | undefined)}
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm"
              >
                <option value="">{t.sinEspecificar}</option>
                {NIVEL_VALORES.map((valor) => (
                  <option key={valor} value={valor}>{t.nivel[valor]}</option>
                ))}
              </select>
            </div>
          </div>

          <label className="block text-sm font-medium text-gray-300 mb-2">{t.diasLabel}</label>
          <input
            type="number"
            min={1}
            max={7}
            value={diasPorSemana}
            onChange={(e) => setDiasPorSemana(Number(e.target.value))}
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white"
          />
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-gray-300 mb-3">{t.catalogoTitulo}</h2>
          <BuscadorEjercicios catalogo={catalogo} onAgregar={handleAgregar} yaAgregados={yaAgregados} />
        </Card>
      </div>

      {/* Columna derecha: ejercicios seleccionados */}
      <div>
        <Card>
          <h2 className="text-sm font-semibold text-gray-300 mb-4">
            {t.ejerciciosTitulo}
            <span className="text-gray-500 font-normal ml-2">({ejercicios.length})</span>
          </h2>

          {ejercicios.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-10">
              {t.sinEjercicios}
            </p>
          ) : (
            <div className="space-y-3">
              {ejercicios.map((ej, index) => (
                <div key={ej.idEjercicio} className="bg-gray-800/50 rounded-lg p-3">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                      {ej.urlImagen ? (
                        <img src={ej.urlImagen} alt={ej.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs text-gray-500">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{ej.nombre}</p>
                      <p className="text-xs text-gray-500">{t.grupos[ej.grupoMuscular as GrupoMuscular] ?? ej.grupoMuscular}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleMover(index, -1)}
                        disabled={index === 0}
                        className="p-1.5 text-gray-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                        title={t.subir}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleMover(index, 1)}
                        disabled={index === ejercicios.length - 1}
                        className="p-1.5 text-gray-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                        title={t.bajar}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleQuitar(ej.idEjercicio)}
                        className="p-1.5 text-gray-500 hover:text-red-400"
                        title={t.quitar}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[11px] text-gray-500 mb-1">{t.series}</label>
                      <input
                        type="number"
                        min={1}
                        value={ej.series}
                        onChange={(e) => actualizarCampo(ej.idEjercicio, 'series', Number(e.target.value))}
                        className="w-full px-2 py-1.5 bg-gray-900 border border-gray-700 rounded text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-500 mb-1">{t.reps}</label>
                      <input
                        type="number"
                        min={1}
                        value={ej.repeticiones}
                        onChange={(e) => actualizarCampo(ej.idEjercicio, 'repeticiones', Number(e.target.value))}
                        className="w-full px-2 py-1.5 bg-gray-900 border border-gray-700 rounded text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-500 mb-1">{t.pesoKg}</label>
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={ej.pesoSugeridoKg ?? ''}
                        placeholder="—"
                        onChange={(e) =>
                          actualizarCampo(
                            ej.idEjercicio,
                            'pesoSugeridoKg',
                            e.target.value === '' ? null : Number(e.target.value)
                          )
                        }
                        className="w-full px-2 py-1.5 bg-gray-900 border border-gray-700 rounded text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-500 mb-1">{t.descSeg}</label>
                      <input
                        type="number"
                        min={0}
                        value={ej.descansoSegundos}
                        onChange={(e) => actualizarCampo(ej.idEjercicio, 'descansoSegundos', Number(e.target.value))}
                        className="w-full px-2 py-1.5 bg-gray-900 border border-gray-700 rounded text-white text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={handleGuardar}
            disabled={guardando}
            className="w-full mt-4 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {guardando ? t.guardando : rutinaIdParaEditar ? t.guardarCambios : t.guardarBiblioteca}
          </button>
        </Card>
      </div>
    </div>
  );
}
