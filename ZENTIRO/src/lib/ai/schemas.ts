/**
 * Esquemas de validación para respuestas de IA
 * Usando Zod para validar el JSON generado por GPT
 */

import { z } from 'zod';
import { LIMITES_GENERACION } from './config';

// Techo de validación de Zod: un poco por encima del límite duro real (LIMITES_GENERACION),
// para poder aceptar y luego recortar si la IA se pasa un poco, sin abrir la puerta a
// respuestas absurdamente grandes (ej. cientos de ejercicios/comidas) que solo costarían
// tokens de más sin llegar nunca a guardarse.
const TECHO_VALIDACION_EJERCICIOS = LIMITES_GENERACION.maxEjerciciosPorRutina + 10;
const TECHO_VALIDACION_COMIDAS = LIMITES_GENERACION.maxComidasPorDieta + 5;

/**
 * Grupos musculares válidos
 */
const grupoMuscularSchema = z.enum([
  'pecho',
  'espalda',
  'hombros',
  'biceps',
  'triceps',
  'antebrazos',
  'abdominales',
  'cuadriceps',
  'isquiotibiales',
  'gluteos',
  'pantorrillas',
  'cuerpo_completo',
  'cardio',
]);

/**
 * Esquema para un ejercicio en una rutina generada
 */
const descansoSegundosSchema = z
  .number()
  .int()
  .min(0)
  .max(600)
  .nullable()
  .optional()
  .transform((valor) => valor ?? 60);

const faseEjercicioSchema = z
  .enum(['calentamiento', 'principal', 'estiramiento'])
  .nullable()
  .optional()
  .transform((valor) => valor ?? 'principal');

// Peso sugerido por cada serie (progresión ascendente típica, ej. [10, 15, 20, 20]).
// Null/ausente cuando no aplica (bodyweight, cardio, estiramiento).
const pesosSeriesSchema = z.array(z.number().min(0).max(500)).max(20).nullable().optional();

const ejercicioRutinaSchema = z.object({
  nombre: z.string().min(1).max(200),
  grupo_muscular: grupoMuscularSchema,
  // La rutina es una lista plana (rutina_ejercicios no tiene columna de día): sin dia_semana
  orden: z.number().int().min(0).max(TECHO_VALIDACION_EJERCICIOS),
  series: z.number().int().min(1).max(20),
  // rutina_ejercicios.repeticiones es smallint en la BD real: siempre un entero, sin rangos ("8-10")
  repeticiones: z.number().int().min(1).max(100),
  peso_sugerido_kg: z.number().nullable().optional(),
  descanso_segundos: descansoSegundosSchema,
  notas: z.string().max(500).nullable().optional(),
  fase: faseEjercicioSchema,
  pesos_series: pesosSeriesSchema,
  // Cómo ejecutar el ejercicio: posición inicial, movimiento paso a paso y consejo/error
  // común a evitar. Se guarda en el catálogo (ejercicios.instrucciones), no por rutina.
  instrucciones: z.string().min(1).max(1000),
});

/**
 * Esquema para una rutina completa generada por IA
 */
export const rutinaGeneradaSchema = z.object({
  nombre: z.string().min(1).max(200),
  descripcion: z.string().min(1).max(1000),
  ejercicios: z.array(ejercicioRutinaSchema).min(1).max(TECHO_VALIDACION_EJERCICIOS),
});

export type RutinaGenerada = z.infer<typeof rutinaGeneradaSchema>;

/**
 * Esquema para un ejercicio alternativo
 */
export const ejercicioAlternativoSchema = z.object({
  nombre: z.string().min(1).max(200),
  grupo_muscular: grupoMuscularSchema,
  series: z.number().int().min(1).max(20),
  repeticiones: z.number().int().min(1).max(100),
  peso_sugerido_kg: z.number().nullable().optional(),
  descanso_segundos: descansoSegundosSchema,
  notas: z.string().max(500).nullable().optional(),
  instrucciones: z.array(z.string().max(500)).optional(),
});

export type EjercicioAlternativo = z.infer<typeof ejercicioAlternativoSchema>;

/**
 * Esquema para un ingrediente
 */
const ingredienteSchema = z.object({
  nombre: z.string().min(1).max(200),
  cantidad: z.number().positive(),
  unidad: z.string().min(1).max(50),
});

/**
 * Esquema para una comida en una dieta
 * (comidas es una lista plana de UN día tipo: sin dia_semana ni tipo_comida,
 * porque esas columnas no existen en la tabla real "comidas". El tipo de
 * comida —desayuno/almuerzo/cena/snack— se infiere en la UI por posición/orden)
 */
const comidaDietaSchema = z.object({
  orden: z.number().int().min(0).max(20),
  nombre: z.string().min(1).max(200),
  descripcion: z.string().max(500).optional(),
  ingredientes: z.array(ingredienteSchema).min(1).max(30),
  calorias: z.number().int().min(0).max(5000),
  proteinas_g: z.number().min(0).max(500),
  carbohidratos_g: z.number().min(0).max(500),
  grasas_g: z.number().min(0).max(500),
});

/**
 * Esquema para una dieta completa generada por IA
 * (proteinas_g/carbohidratos_g/grasas_g diarios son solo para que la IA calcule
 * bien el plan; no se guardan en la tabla "dietas" —solo tiene calorias_objetivo—,
 * se muestran en la UI sumando las comidas ya guardadas)
 */
export const dietaGeneradaSchema = z.object({
  nombre: z.string().min(1).max(200),
  descripcion: z.string().min(1).max(1000),
  calorias_diarias: z.number().int().min(500).max(10000),
  proteinas_g: z.number().int().min(0).max(1000),
  carbohidratos_g: z.number().int().min(0).max(1500),
  grasas_g: z.number().int().min(0).max(500),
  comidas: z.array(comidaDietaSchema).min(1).max(TECHO_VALIDACION_COMIDAS),
});

export type DietaGenerada = z.infer<typeof dietaGeneradaSchema>;

/**
 * Esquema para una comida ajustada
 */
export const comidaAjustadaSchema = z.object({
  nombre: z.string().min(1).max(200),
  descripcion: z.string().max(500).optional(),
  ingredientes: z.array(ingredienteSchema).min(1).max(30),
  calorias: z.number().int().min(0).max(5000),
  proteinas_g: z.number().min(0).max(500),
  carbohidratos_g: z.number().min(0).max(500),
  grasas_g: z.number().min(0).max(500),
  notas: z.string().max(500).optional(),
});

export type ComidaAjustada = z.infer<typeof comidaAjustadaSchema>;

/**
 * Intenta parsear y validar una respuesta JSON de la IA
 */
export function parsearRespuestaIA<T>(
  respuesta: string,
  schema: z.ZodType<T, z.ZodTypeDef, any>
): { exito: true; datos: T } | { exito: false; error: string } {
  try {
    // Intentar limpiar la respuesta si tiene markdown
    let jsonLimpio = respuesta.trim();

    // Remover backticks de markdown si existen
    if (jsonLimpio.startsWith('```json')) {
      jsonLimpio = jsonLimpio.slice(7);
    } else if (jsonLimpio.startsWith('```')) {
      jsonLimpio = jsonLimpio.slice(3);
    }
    if (jsonLimpio.endsWith('```')) {
      jsonLimpio = jsonLimpio.slice(0, -3);
    }
    jsonLimpio = jsonLimpio.trim();

    // Parsear JSON
    const parsed = JSON.parse(jsonLimpio);

    // Validar con Zod
    const resultado = schema.safeParse(parsed);

    if (!resultado.success) {
      console.error('Error de validación Zod:', resultado.error.errors);
      return {
        exito: false,
        error: `Respuesta inválida: ${resultado.error.errors[0]?.message || 'formato incorrecto'}`,
      };
    }

    return { exito: true, datos: resultado.data };
  } catch (error) {
    console.error('Error parseando respuesta de IA:', error);
    return {
      exito: false,
      error: 'La respuesta de la IA no es un JSON válido',
    };
  }
}
