import type { Json } from '@/types/database.generated';

/**
 * rutina_ejercicios.pesos_series es jsonb en la base — el generador de tipos
 * no puede saber que en la práctica siempre es un array de números (lo arma
 * el modo entrenamiento al ir registrando el peso usado en cada serie), así
 * que lo tipa como Json genérico. Esto valida esa forma antes de tratarlo
 * como number[]: si no es un array, [] como fallback; si es un array pero
 * algún elemento no es un número (dato corrupto/inesperado), se descarta solo
 * ese elemento en vez de perder toda la progresión.
 */
export function normalizarPesosSeries(valor: Json | null | undefined): number[] {
  if (!Array.isArray(valor)) return [];
  return valor.filter((v): v is number => typeof v === 'number');
}
