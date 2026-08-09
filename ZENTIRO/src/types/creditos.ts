/**
 * Constantes de costos de créditos por acción
 * Sincronizadas con la tabla configuracion_ia en la base de datos
 */

import type { AccionIA } from './database.types';

/**
 * Créditos que cuesta cada acción de IA
 * Estos valores deben coincidir con la configuración en la base de datos
 */
export const COSTOS_CREDITOS: Record<AccionIA, number> = {
  generar_rutina: 10,
  modificar_ejercicio: 2,
  generar_dieta: 15,
  ajustar_comida: 3,
} as const;

/**
 * Descripciones de cada acción para mostrar al usuario
 */
export const DESCRIPCIONES_ACCIONES: Record<AccionIA, { es: string; en: string }> = {
  generar_rutina: {
    es: 'Generar una rutina personalizada',
    en: 'Generate a personalized routine',
  },
  modificar_ejercicio: {
    es: 'Cambiar un ejercicio de la rutina',
    en: 'Change an exercise in the routine',
  },
  generar_dieta: {
    es: 'Generar un plan de alimentación',
    en: 'Generate a meal plan',
  },
  ajustar_comida: {
    es: 'Ajustar una comida del plan',
    en: 'Adjust a meal in the plan',
  },
} as const;

/**
 * Iconos para cada acción (usando nombres de Lucide React)
 */
export const ICONOS_ACCIONES: Record<AccionIA, string> = {
  generar_rutina: 'dumbbell',
  modificar_ejercicio: 'replace',
  generar_dieta: 'utensils',
  ajustar_comida: 'chef-hat',
} as const;

/**
 * Calcula el porcentaje de créditos usados
 */
export function calcularPorcentajeCreditos(usados: number, totales: number): number {
  if (totales === 0) return 100;
  return Math.min(100, Math.round((usados / totales) * 100));
}

/**
 * Calcula los créditos restantes
 */
export function calcularCreditosRestantes(disponibles: number, totales: number): number {
  return totales - disponibles;
}

/**
 * Verifica si el usuario tiene suficientes créditos para una acción
 */
export function tieneCreditosSuficientes(
  creditosDisponibles: number,
  accion: AccionIA
): boolean {
  return creditosDisponibles >= COSTOS_CREDITOS[accion];
}

/**
 * Formatea el costo de una acción para mostrar al usuario
 */
export function formatearCostoAccion(accion: AccionIA, idioma: 'es' | 'en' = 'es'): string {
  const costo = COSTOS_CREDITOS[accion];
  const credito = idioma === 'es' ? 'crédito' : 'credit';
  const creditos = idioma === 'es' ? 'créditos' : 'credits';
  return `${costo} ${costo === 1 ? credito : creditos}`;
}

/**
 * Mensajes de error cuando no hay créditos suficientes
 */
export const MENSAJES_SIN_CREDITOS = {
  es: {
    titulo: 'Sin créditos suficientes',
    descripcion: 'Alcanzaste tu límite mensual de créditos. Renueva o sube de plan para continuar.',
    botonRenovar: 'Ver planes',
  },
  en: {
    titulo: 'Insufficient credits',
    descripcion: 'You have reached your monthly credit limit. Upgrade your plan to continue.',
    botonRenovar: 'View plans',
  },
} as const;
