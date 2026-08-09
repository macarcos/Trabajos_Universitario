'use client';

/**
 * Vista de detalle de una dieta
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui';
import { generarPdfDieta } from '@/lib/pdf/dietaPdf';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { Dieta, Comida } from '@/types/database.types';

interface DetalleDietaProps {
  dieta: Dieta & {
    comidas: Comida[];
  };
  onEliminar?: () => Promise<void>;
}

const TEXTOS = {
  es: {
    volver: 'Volver',
    generadaConIA: 'Generada con IA',
    descargarPdf: 'Descargar PDF',
    // "comidas" no tiene columna de tipo (desayuno/almuerzo/cena/snack): se infiere
    // una etiqueta solo a partir de la posición ("orden") dentro del día, según
    // cuántas comidas tenga el plan.
    etiquetasPorCantidad: {
      1: ['Comida'],
      2: ['Desayuno', 'Cena'],
      3: ['Desayuno', 'Almuerzo', 'Cena'],
      4: ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'],
      5: ['Desayuno', 'Almuerzo', 'Merienda', 'Cena', 'Snack'],
      6: ['Desayuno', 'Snack', 'Almuerzo', 'Merienda', 'Cena', 'Snack'],
    } as Record<number, string[]>,
    desayuno: 'Desayuno',
    cena: 'Cena',
    comidaN: (n: number) => `Comida ${n}`,
    objetivoKcal: (n: number) => `Objetivo: ${n} kcal/día`,
    totalDelPlan: 'Total del plan',
    proteinas: 'Proteínas',
    carbos: 'Carbos',
    grasas: 'Grasas',
    gProteinas: (n: number | null) => `${n}g proteínas`,
    gCarbos: (n: number | null) => `${n}g carbos`,
    gGrasas: (n: number | null) => `${n}g grasas`,
    confirmarTitulo: '¿Eliminar dieta?',
    confirmarDesc: 'Esta acción no se puede deshacer. Se eliminarán todas las comidas de esta dieta.',
    cancelar: 'Cancelar',
    eliminando: 'Eliminando...',
    eliminar: 'Eliminar',
  },
  en: {
    volver: 'Back',
    generadaConIA: 'AI generated',
    descargarPdf: 'Download PDF',
    etiquetasPorCantidad: {
      1: ['Meal'],
      2: ['Breakfast', 'Dinner'],
      3: ['Breakfast', 'Lunch', 'Dinner'],
      4: ['Breakfast', 'Lunch', 'Snack', 'Dinner'],
      5: ['Breakfast', 'Lunch', 'Snack', 'Dinner', 'Snack'],
      6: ['Breakfast', 'Snack', 'Lunch', 'Snack', 'Dinner', 'Snack'],
    } as Record<number, string[]>,
    desayuno: 'Breakfast',
    cena: 'Dinner',
    comidaN: (n: number) => `Meal ${n}`,
    objetivoKcal: (n: number) => `Target: ${n} kcal/day`,
    totalDelPlan: 'Plan total',
    proteinas: 'Protein',
    carbos: 'Carbs',
    grasas: 'Fat',
    gProteinas: (n: number | null) => `${n}g protein`,
    gCarbos: (n: number | null) => `${n}g carbs`,
    gGrasas: (n: number | null) => `${n}g fat`,
    confirmarTitulo: 'Delete diet?',
    confirmarDesc: 'This action cannot be undone. All meals in this diet will be deleted.',
    cancelar: 'Cancel',
    eliminando: 'Deleting...',
    eliminar: 'Delete',
  },
};

export function DetalleDieta({ dieta, onEliminar }: DetalleDietaProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [eliminando, setEliminando] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);

  function etiquetaComida(orden: number, total: number): string {
    const etiquetas = t.etiquetasPorCantidad[total];
    if (etiquetas && etiquetas[orden]) return etiquetas[orden];
    if (orden === 0) return t.desayuno;
    if (orden === total - 1) return t.cena;
    return t.comidaN(orden + 1);
  }

  const comidas = [...dieta.comidas].sort((a, b) => a.orden - b.orden);

  const handleEliminar = async () => {
    if (!onEliminar) return;
    setEliminando(true);
    await onEliminar();
    router.push('/dietas');
  };

  // Totales del día: no existen como columnas de "dietas" (solo calorias_objetivo se guarda),
  // así que se calculan sumando las comidas ya guardadas.
  const totalesDia = comidas.reduce(
    (acc, comida) => ({
      calorias: acc.calorias + (comida.calorias || 0),
      proteinas: acc.proteinas + (comida.proteinas_g || 0),
      carbohidratos: acc.carbohidratos + (comida.carbohidratos_g || 0),
      grasas: acc.grasas + (comida.grasas_g || 0),
    }),
    { calorias: 0, proteinas: 0, carbohidratos: 0, grasas: 0 }
  );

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

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {dieta.generada_por_ia && (
                <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded-full">
                  {t.generadaConIA}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">{dieta.nombre}</h1>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => generarPdfDieta(dieta)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
              title={t.descargarPdf}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
            <button
              onClick={() => setMostrarConfirmar(true)}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Macros: objetivo vs. total real de las comidas guardadas */}
      <Card className="mb-4">
        <h2 className="text-sm font-medium text-gray-400 mb-3">
          {dieta.calorias_objetivo ? t.objetivoKcal(dieta.calorias_objetivo) : t.totalDelPlan}
        </h2>
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-400 tabular-nums">{totalesDia.calorias}</p>
            <p className="text-xs text-gray-500">kcal</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-400 tabular-nums">{totalesDia.proteinas}g</p>
            <p className="text-xs text-gray-500">{t.proteinas}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-400 tabular-nums">{totalesDia.carbohidratos}g</p>
            <p className="text-xs text-gray-500">{t.carbos}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-400 tabular-nums">{totalesDia.grasas}g</p>
            <p className="text-xs text-gray-500">{t.grasas}</p>
          </div>
        </div>
      </Card>

      {/* Comidas del día */}
      <div className="space-y-4">
        {comidas.map((comida) => (
          <Card key={comida.id}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm text-gray-500">{etiquetaComida(comida.orden, comidas.length)}</p>
                <h3 className="text-lg font-semibold text-white">{comida.nombre}</h3>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-orange-400">{comida.calorias} kcal</p>
              </div>
            </div>

            {comida.descripcion && (
              <p className="text-sm text-gray-400 mb-3">{comida.descripcion}</p>
            )}

            {/* Macros de la comida */}
            <div className="flex items-center gap-4 text-xs text-gray-500 pt-3 border-t border-gray-800">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-red-400 rounded-full" />
                {t.gProteinas(comida.proteinas_g)}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-blue-400 rounded-full" />
                {t.gCarbos(comida.carbohidratos_g)}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-yellow-400 rounded-full" />
                {t.gGrasas(comida.grasas_g)}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal de confirmación */}
      {mostrarConfirmar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-sm w-full">
            <h3 className="text-lg font-semibold text-white mb-2">{t.confirmarTitulo}</h3>
            <p className="text-gray-400 text-sm mb-6">
              {t.confirmarDesc}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMostrarConfirmar(false)}
                className="flex-1 py-2 px-4 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                {t.cancelar}
              </button>
              <button
                onClick={handleEliminar}
                disabled={eliminando}
                className="flex-1 py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {eliminando ? t.eliminando : t.eliminar}
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
