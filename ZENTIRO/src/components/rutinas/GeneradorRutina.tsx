'use client';

/**
 * Formulario de generación de rutinas con IA
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGenerarRutina } from '@/hooks';
import { SkeletonGenerando } from '@/components/ui/SkeletonLoader';
import { Card } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { ObjetivoTipo, NivelTipo, GrupoMuscular } from '@/types/database.types';

interface GeneradorRutinaProps {
  objetivoInicial: ObjetivoTipo;
  nivelInicial: NivelTipo;
  diasInicial: number;
  creditosDisponibles: number;
}

const COSTO_CREDITOS = 10;

const OBJETIVO_VALORES: ObjetivoTipo[] = ['perder_peso', 'ganar_musculo', 'mantener', 'resistencia', 'flexibilidad'];
const NIVEL_VALORES: NivelTipo[] = ['principiante', 'intermedio', 'avanzado'];
const GRUPO_VALORES: GrupoMuscular[] = [
  'pecho', 'espalda', 'hombros', 'biceps', 'triceps',
  'abdominales', 'cuadriceps', 'isquiotibiales', 'gluteos', 'pantorrillas', 'cuerpo_completo',
];

const TEXTOS = {
  es: {
    volver: 'Volver',
    generandoMensaje: 'Generando tu rutina personalizada...',
    generandoAyuda: 'Esto puede tomar unos segundos. La IA está creando ejercicios adaptados a tu perfil.',
    titulo: 'Generar Nueva Rutina',
    subtitulo: 'La IA creará una rutina personalizada según tus preferencias',
    costo: (n: number) => `Costo: ${n} créditos`,
    tienesCreditos: (n: number) => `Tienes ${n} créditos disponibles`,
    creditosInsuficientes: 'Créditos insuficientes',
    objetivoLabel: 'Objetivo',
    objetivo: {
      perder_peso: '🔥 Perder peso',
      ganar_musculo: '💪 Ganar músculo',
      mantener: '⚖️ Mantener',
      resistencia: '🏃 Resistencia',
      flexibilidad: '🧘 Flexibilidad',
    } as Record<ObjetivoTipo, string>,
    nivelLabel: 'Tu nivel',
    nivel: {
      principiante: 'Principiante',
      intermedio: 'Intermedio',
      avanzado: 'Avanzado',
    } as Record<NivelTipo, string>,
    diasLabel: 'Días de entrenamiento a la semana',
    cantidadLabel: 'Cantidad de ejercicios en la rutina',
    cantidadAyuda: 'La IA generará exactamente esta cantidad de ejercicios en total',
    gruposLabel: 'Grupos musculares a trabajar (opcional)',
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
    gruposAyuda: 'Si no seleccionas ninguno, la IA elegirá según tu objetivo',
    preferenciasLabel: 'Preferencias adicionales (opcional)',
    preferenciasPlaceholder: 'Ej: Tengo lesión en la rodilla, prefiero ejercicios sin peso muerto...',
    generando: 'Generando...',
    generar: (n: number) => `Generar rutina (${n} créditos)`,
  },
  en: {
    volver: 'Back',
    generandoMensaje: 'Generating your personalized routine...',
    generandoAyuda: 'This may take a few seconds. The AI is creating exercises tailored to your profile.',
    titulo: 'Generate New Routine',
    subtitulo: 'The AI will create a personalized routine based on your preferences',
    costo: (n: number) => `Cost: ${n} credits`,
    tienesCreditos: (n: number) => `You have ${n} credits available`,
    creditosInsuficientes: 'Insufficient credits',
    objetivoLabel: 'Goal',
    objetivo: {
      perder_peso: '🔥 Lose weight',
      ganar_musculo: '💪 Build muscle',
      mantener: '⚖️ Maintain',
      resistencia: '🏃 Endurance',
      flexibilidad: '🧘 Flexibility',
    } as Record<ObjetivoTipo, string>,
    nivelLabel: 'Your level',
    nivel: {
      principiante: 'Beginner',
      intermedio: 'Intermediate',
      avanzado: 'Advanced',
    } as Record<NivelTipo, string>,
    diasLabel: 'Training days per week',
    cantidadLabel: 'Number of exercises in the routine',
    cantidadAyuda: 'The AI will generate exactly this many exercises in total',
    gruposLabel: 'Muscle groups to target (optional)',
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
    gruposAyuda: "If you don't select any, the AI will choose based on your goal",
    preferenciasLabel: 'Additional preferences (optional)',
    preferenciasPlaceholder: 'E.g: I have a knee injury, I prefer exercises without deadlifts...',
    generando: 'Generating...',
    generar: (n: number) => `Generate routine (${n} credits)`,
  },
};

export function GeneradorRutina({
  objetivoInicial,
  nivelInicial,
  diasInicial,
  creditosDisponibles,
}: GeneradorRutinaProps) {
  const router = useRouter();
  const { generar, cargando, error } = useGenerarRutina();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];

  const [objetivo, setObjetivo] = useState<ObjetivoTipo>(objetivoInicial);
  const [nivel, setNivel] = useState<NivelTipo>(nivelInicial);
  const [dias, setDias] = useState(diasInicial);
  const [cantidadEjercicios, setCantidadEjercicios] = useState(6);
  const [gruposSeleccionados, setGruposSeleccionados] = useState<GrupoMuscular[]>([]);
  // Sin selector de equipamiento en la UI todavía: queda siempre vacío
  // (equipamientoDisponible: undefined más abajo), a la espera de esa
  // funcionalidad. setEquipamiento no existe porque nada lo llama hoy.
  const [equipamiento] = useState<string[]>([]);
  const [preferencias, setPreferencias] = useState('');

  const tieneCreditos = creditosDisponibles >= COSTO_CREDITOS;

  const toggleGrupo = (grupo: GrupoMuscular) => {
    setGruposSeleccionados((prev) =>
      prev.includes(grupo) ? prev.filter((g) => g !== grupo) : [...prev, grupo]
    );
  };

  const handleGenerar = async () => {
    const resultado = await generar({
      objetivo,
      nivel,
      diasPorSemana: dias,
      cantidadEjercicios,
      gruposMusculares: gruposSeleccionados.length > 0 ? gruposSeleccionados : undefined,
      equipamientoDisponible: equipamiento.length > 0 ? equipamiento : undefined,
      restricciones: preferencias || undefined,
      idioma,
    });

    if (resultado?.datos?.rutina) {
      router.push(`/rutinas/${resultado.datos.rutinaId}`);
    }
  };

  if (cargando) {
    return (
      <Card>
        <SkeletonGenerando mensaje={t.generandoMensaje} />
        <p className="text-center text-sm text-gray-500 mt-4">
          {t.generandoAyuda}
        </p>
      </Card>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.volver}
        </button>
        <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
        <p className="text-gray-400 mt-1">
          {t.subtitulo}
        </p>
      </div>

      {/* Alerta de créditos */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 rounded-lg">
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-medium">{t.costo(COSTO_CREDITOS)}</p>
              <p className="text-sm text-gray-500">{t.tienesCreditos(creditosDisponibles)}</p>
            </div>
          </div>
          {!tieneCreditos && (
            <span className="px-3 py-1 bg-red-500/20 text-red-400 text-sm rounded-lg">
              {t.creditosInsuficientes}
            </span>
          )}
        </div>
      </Card>

      {/* Formulario */}
      <Card>
        <div className="space-y-6">
          {/* Objetivo */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">{t.objetivoLabel}</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {OBJETIVO_VALORES.map((valor) => (
                <button
                  key={valor}
                  onClick={() => setObjetivo(valor)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    objetivo === valor
                      ? 'bg-emerald-500 text-black'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {t.objetivo[valor]}
                </button>
              ))}
            </div>
          </div>

          {/* Nivel */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">{t.nivelLabel}</label>
            <div className="grid grid-cols-3 gap-2">
              {NIVEL_VALORES.map((valor) => (
                <button
                  key={valor}
                  onClick={() => setNivel(valor)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    nivel === valor
                      ? 'bg-emerald-500 text-black'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {t.nivel[valor]}
                </button>
              ))}
            </div>
          </div>

          {/* Días */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {t.diasLabel}
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="1"
                max="7"
                value={dias}
                onChange={(e) => setDias(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <span className="text-2xl font-bold text-emerald-400 w-8 text-center tabular-nums">
                {dias}
              </span>
            </div>
          </div>

          {/* Cantidad de ejercicios */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {t.cantidadLabel}
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="4"
                max="10"
                value={cantidadEjercicios}
                onChange={(e) => setCantidadEjercicios(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <span className="text-2xl font-bold text-emerald-400 w-8 text-center tabular-nums">
                {cantidadEjercicios}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {t.cantidadAyuda}
            </p>
          </div>

          {/* Grupos musculares */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {t.gruposLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {GRUPO_VALORES.map((valor) => (
                <button
                  key={valor}
                  onClick={() => toggleGrupo(valor)}
                  className={`py-1.5 px-3 rounded-full text-sm transition-all ${
                    gruposSeleccionados.includes(valor)
                      ? 'bg-emerald-500 text-black'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {t.grupos[valor]}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {t.gruposAyuda}
            </p>
          </div>

          {/* Preferencias adicionales */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {t.preferenciasLabel}
            </label>
            <textarea
              value={preferencias}
              onChange={(e) => setPreferencias(e.target.value)}
              placeholder={t.preferenciasPlaceholder}
              rows={3}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Botón generar */}
          <button
            onClick={handleGenerar}
            disabled={!tieneCreditos || cargando}
            className="w-full py-3 px-4 rounded-lg font-semibold text-black bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cargando ? t.generando : t.generar(COSTO_CREDITOS)}
          </button>
        </div>
      </Card>
    </div>
  );
}
