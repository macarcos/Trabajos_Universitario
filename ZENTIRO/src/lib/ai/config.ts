/**
 * Configuración del motor de IA
 * Costos, límites y configuración de OpenAI
 */

import type { AccionIA } from '@/types/database.types';

/**
 * Modelo de OpenAI a usar
 */
export const MODELO_IA = 'gpt-4o-mini';

/**
 * Configuración de la llamada a OpenAI
 */
export const CONFIG_OPENAI = {
  modelo: MODELO_IA,
  temperatura: 0.7,
  maxTokens: 4000,
  timeoutMs: 30000,
  maxReintentos: 2,
} as const;

/**
 * Límites duros de generación (protección de margen/costo real en OpenAI).
 * Se aplican SIEMPRE en el backend, sin importar lo que pida el usuario (por selector
 * o por texto libre en preferencias/restricciones): ningún número mayor a estos límites
 * puede llegar a guardarse en la base de datos ni a costear más tokens de salida de los
 * necesarios. Una generación es SIEMPRE una única rutina o una única dieta, nunca un plan
 * de varios días/semanas/meses.
 */
export const LIMITES_GENERACION = {
  maxEjerciciosPorRutina: 20,
  maxComidasPorDieta: 15,
  // max_tokens de la llamada a OpenAI, acotado con margen para el máximo de arriba: aunque
  // el usuario intente forzar una respuesta gigante (ej. "rutina para todo el mes"), OpenAI
  // se corta acá y no se paga de más por tokens de salida que después se van a descartar.
  maxTokensRutina: 2500,
  maxTokensDieta: 3500,
} as const;

/**
 * Costos por millón de tokens (en centavos USD)
 * GPT-4o-mini (julio 2024): $0.15/1M input, $0.60/1M output
 */
export const COSTOS_TOKENS = {
  'gpt-4o-mini': {
    inputPorMillon: 15,   // $0.15 en centavos = 15
    outputPorMillon: 60,  // $0.60 en centavos = 60
  },
  'gpt-4o': {
    inputPorMillon: 250,  // $2.50
    outputPorMillon: 1000, // $10.00
  },
} as const;

/**
 * Créditos que cuesta cada acción (lo que ve el usuario)
 */
export const CREDITOS_POR_ACCION: Record<AccionIA, number> = {
  generar_rutina: 10,
  modificar_ejercicio: 2,
  generar_dieta: 15,
  ajustar_comida: 3,
} as const;

/**
 * Calcula el costo real de una llamada en centavos USD
 */
export function calcularCostoReal(
  tokensPrompt: number,
  tokensRespuesta: number,
  modelo: keyof typeof COSTOS_TOKENS = 'gpt-4o-mini'
): number {
  const costos = COSTOS_TOKENS[modelo];
  const costoInput = (tokensPrompt / 1_000_000) * costos.inputPorMillon;
  const costoOutput = (tokensRespuesta / 1_000_000) * costos.outputPorMillon;
  return costoInput + costoOutput;
}

/**
 * Mensajes de error para el usuario
 */
export const ERRORES_IA = {
  es: {
    sinCreditos: 'No tienes créditos suficientes. Actualiza tu plan para continuar.',
    topeAlcanzado: 'Alcanzaste tu límite mensual de uso de IA. Tu cuota se reinicia el próximo ciclo.',
    errorParseo: 'La IA generó una respuesta inválida. Intenta de nuevo.',
    errorRed: 'Error de conexión. Verifica tu internet e intenta de nuevo.',
    errorServidor: 'Error del servidor. Intenta de nuevo en unos momentos.',
    emailNoVerificado: 'Debes verificar tu email antes de usar la IA.',
    timeout: 'La solicitud tardó demasiado. Intenta de nuevo.',
  },
  en: {
    sinCreditos: "You don't have enough credits. Upgrade your plan to continue.",
    topeAlcanzado: 'You reached your monthly AI usage limit. Your quota resets next cycle.',
    errorParseo: 'The AI generated an invalid response. Please try again.',
    errorRed: 'Connection error. Check your internet and try again.',
    errorServidor: 'Server error. Please try again in a moment.',
    emailNoVerificado: 'You must verify your email before using AI.',
    timeout: 'The request took too long. Please try again.',
  },
} as const;

/**
 * Avisos que el backend le agrega al contenido generado (no vienen de la IA)
 * cuando el usuario pidió más de lo que permite el límite duro. Tienen que
 * quedar en el mismo idioma en que se generó el resto del contenido.
 */
export const AVISOS_GENERACION = {
  es: {
    limiteEjercicios: (max: number) =>
      `(Se generó el máximo permitido de ${max} ejercicios por generación; se ajustó la cantidad solicitada.)`,
    limiteComidas: (max: number) => `(máx. ${max} comidas por generación)`,
  },
  en: {
    limiteEjercicios: (max: number) =>
      `(Generated the maximum allowed of ${max} exercises per generation; the requested amount was adjusted.)`,
    limiteComidas: (max: number) => `(max. ${max} meals per generation)`,
  },
} as const;
