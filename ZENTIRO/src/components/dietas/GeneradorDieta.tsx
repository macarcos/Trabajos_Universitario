'use client';

/**
 * Formulario de generación de dietas con IA
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGenerarDieta } from '@/hooks';
import { SkeletonGenerando } from '@/components/ui/SkeletonLoader';
import { Card } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { ObjetivoTipo, Genero } from '@/types/database.types';

interface GeneradorDietaProps {
  objetivoInicial: ObjetivoTipo;
  pesoInicial?: number;
  alturaInicial?: number;
  edadInicial?: number;
  generoInicial?: Genero;
  restriccionesIniciales: string[];
  creditosDisponibles: number;
}

const COSTO_CREDITOS = 15;

const OBJETIVO_DIETA_VALORES: ObjetivoTipo[] = ['perder_peso', 'ganar_musculo', 'mantener'];

// Estos son los valores reales que se guardan en perfiles.restricciones_alimentarias
// y que se le pasan a la IA (ver DietaGeneradaIA) — siempre en español,
// sin importar el idioma de la interfaz. Solo la ETIQUETA mostrada se traduce
// (ver TEXTOS.restricciones más abajo, indexado por este mismo valor).
const RESTRICCIONES_COMUNES = [
  'Vegetariano',
  'Vegano',
  'Sin gluten',
  'Sin lactosa',
  'Bajo en sodio',
  'Sin frutos secos',
  'Sin mariscos',
  'Kosher',
  'Halal',
];

const TEXTOS = {
  es: {
    volver: 'Volver',
    generandoMensaje: 'Generando tu plan de alimentación...',
    generandoAyuda: 'Esto puede tomar unos segundos. La IA está calculando tus macros y creando recetas.',
    titulo: 'Generar Nueva Dieta',
    subtitulo: 'La IA creará un plan de alimentación personalizado con macros',
    costo: (n: number) => `Costo: ${n} créditos`,
    tienesCreditos: (n: number) => `Tienes ${n} créditos disponibles`,
    creditosInsuficientes: 'Créditos insuficientes',
    objetivoLabel: 'Objetivo',
    objetivo: {
      perder_peso: '🔥 Perder peso',
      ganar_musculo: '💪 Ganar músculo',
      mantener: '⚖️ Mantener',
    } as Partial<Record<ObjetivoTipo, string>>,
    pesoLabel: 'Peso (kg)',
    alturaLabel: 'Altura (cm)',
    edadLabel: 'Edad',
    generoLabel: 'Género',
    seleccionar: 'Seleccionar',
    masculino: 'Masculino',
    femenino: 'Femenino',
    otro: 'Otro',
    comidasPorDiaLabel: 'Comidas por día',
    incluye: (n: number) => `Incluye desayuno, almuerzo, cena y ${n} snack${n === 1 ? '' : 's'}`,
    restriccionesLabel: 'Restricciones alimentarias (opcional)',
    // Clave = valor real (español, ver RESTRICCIONES_COMUNES); valor = etiqueta mostrada
    restricciones: {
      'Vegetariano': 'Vegetariano',
      'Vegano': 'Vegano',
      'Sin gluten': 'Sin gluten',
      'Sin lactosa': 'Sin lactosa',
      'Bajo en sodio': 'Bajo en sodio',
      'Sin frutos secos': 'Sin frutos secos',
      'Sin mariscos': 'Sin mariscos',
      'Kosher': 'Kosher',
      'Halal': 'Halal',
    } as Record<string, string>,
    preferenciasLabel: 'Preferencias adicionales (opcional)',
    preferenciasPlaceholder: 'Ej: Prefiero comidas rápidas de preparar, no me gusta el pescado...',
    generando: 'Generando...',
    generar: (n: number) => `Generar dieta (${n} créditos)`,
  },
  en: {
    volver: 'Back',
    generandoMensaje: 'Generating your meal plan...',
    generandoAyuda: 'This may take a few seconds. The AI is calculating your macros and creating recipes.',
    titulo: 'Generate New Diet',
    subtitulo: 'The AI will create a personalized meal plan with macros',
    costo: (n: number) => `Cost: ${n} credits`,
    tienesCreditos: (n: number) => `You have ${n} credits available`,
    creditosInsuficientes: 'Insufficient credits',
    objetivoLabel: 'Goal',
    objetivo: {
      perder_peso: '🔥 Lose weight',
      ganar_musculo: '💪 Build muscle',
      mantener: '⚖️ Maintain',
    } as Partial<Record<ObjetivoTipo, string>>,
    pesoLabel: 'Weight (kg)',
    alturaLabel: 'Height (cm)',
    edadLabel: 'Age',
    generoLabel: 'Gender',
    seleccionar: 'Select',
    masculino: 'Male',
    femenino: 'Female',
    otro: 'Other',
    comidasPorDiaLabel: 'Meals per day',
    incluye: (n: number) => `Includes breakfast, lunch, dinner and ${n} snack${n === 1 ? '' : 's'}`,
    restriccionesLabel: 'Dietary restrictions (optional)',
    // Clave = valor real guardado (siempre en español, ver RESTRICCIONES_COMUNES); valor = etiqueta mostrada en inglés
    restricciones: {
      'Vegetariano': 'Vegetarian',
      'Vegano': 'Vegan',
      'Sin gluten': 'Gluten-free',
      'Sin lactosa': 'Dairy-free',
      'Bajo en sodio': 'Low sodium',
      'Sin frutos secos': 'Nut-free',
      'Sin mariscos': 'Shellfish-free',
      'Kosher': 'Kosher',
      'Halal': 'Halal',
    } as Record<string, string>,
    preferenciasLabel: 'Additional preferences (optional)',
    preferenciasPlaceholder: "E.g: I prefer quick meals to prepare, I don't like fish...",
    generando: 'Generating...',
    generar: (n: number) => `Generate diet (${n} credits)`,
  },
};

export function GeneradorDieta({
  objetivoInicial,
  pesoInicial,
  alturaInicial,
  edadInicial,
  generoInicial,
  restriccionesIniciales,
  creditosDisponibles,
}: GeneradorDietaProps) {
  const router = useRouter();
  const { generar, cargando, error } = useGenerarDieta();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];

  const [objetivo, setObjetivo] = useState<ObjetivoTipo>(objetivoInicial);
  const [peso, setPeso] = useState(pesoInicial || 70);
  const [altura, setAltura] = useState(alturaInicial || 170);
  const [edad, setEdad] = useState(edadInicial || 30);
  const [genero, setGenero] = useState<'masculino' | 'femenino' | 'otro' | undefined>(
    generoInicial === 'prefiero_no_decir' ? undefined : generoInicial
  );
  const [restricciones, setRestricciones] = useState<string[]>(restriccionesIniciales);
  const [comidasPorDia, setComidasPorDia] = useState(4);
  const [preferencias, setPreferencias] = useState('');

  const tieneCreditos = creditosDisponibles >= COSTO_CREDITOS;

  const toggleRestriccion = (restriccion: string) => {
    setRestricciones((prev) =>
      prev.includes(restriccion)
        ? prev.filter((r) => r !== restriccion)
        : [...prev, restriccion]
    );
  };

  const handleGenerar = async () => {
    if (!genero) {
      return;
    }

    const resultado = await generar({
      objetivo,
      pesoKg: peso,
      alturaKg: altura,
      edad,
      genero,
      nivelActividad: 'moderado',
      restricciones: restricciones.length > 0 ? restricciones : undefined,
      comidasPorDia,
      preferencias: preferencias || undefined,
      idioma,
    });

    if (resultado?.datos?.dieta) {
      router.push(`/dietas/${resultado.datos.dietaId}`);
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
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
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
              {OBJETIVO_DIETA_VALORES.map((valor) => (
                <button
                  key={valor}
                  onClick={() => setObjetivo(valor)}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    objetivo === valor
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {t.objetivo[valor]}
                </button>
              ))}
            </div>
          </div>

          {/* Datos físicos */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.pesoLabel}</label>
              <input
                type="number"
                value={peso}
                onChange={(e) => setPeso(Number(e.target.value))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.alturaLabel}</label>
              <input
                type="number"
                value={altura}
                onChange={(e) => setAltura(Number(e.target.value))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.edadLabel}</label>
              <input
                type="number"
                value={edad}
                onChange={(e) => setEdad(Number(e.target.value))}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">{t.generoLabel}</label>
              <select
                value={genero || ''}
                onChange={(e) =>
                  setGenero((e.target.value || undefined) as 'masculino' | 'femenino' | 'otro' | undefined)
                }
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">{t.seleccionar}</option>
                <option value="masculino">{t.masculino}</option>
                <option value="femenino">{t.femenino}</option>
                <option value="otro">{t.otro}</option>
              </select>
            </div>
          </div>

          {/* Comidas por día */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {t.comidasPorDiaLabel}
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="3"
                max="6"
                value={comidasPorDia}
                onChange={(e) => setComidasPorDia(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <span className="text-2xl font-bold text-purple-400 w-8 text-center tabular-nums">
                {comidasPorDia}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {t.incluye(comidasPorDia - 3)}
            </p>
          </div>

          {/* Restricciones */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {t.restriccionesLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {RESTRICCIONES_COMUNES.map((restriccion) => (
                <button
                  key={restriccion}
                  onClick={() => toggleRestriccion(restriccion)}
                  className={`py-1.5 px-3 rounded-full text-sm transition-all ${
                    restricciones.includes(restriccion)
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {t.restricciones[restriccion] ?? restriccion}
                </button>
              ))}
            </div>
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
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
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
            className="w-full py-3 px-4 rounded-lg font-semibold text-white bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cargando ? t.generando : t.generar(COSTO_CREDITOS)}
          </button>
        </div>
      </Card>
    </div>
  );
}
