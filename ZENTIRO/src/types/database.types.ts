/**
 * Puente entre los tipos generados desde el esquema real de Supabase
 * (database.generated.ts, generado con `npm run db:generate-types`) y los
 * nombres cortos que usa el resto de la app (Perfil, Rutina, RolTipo, etc.).
 *
 * Este archivo YA NO define la forma de las tablas a mano — eso viene de
 * database.generated.ts, que hay que regenerar cada vez que cambie el
 * esquema real (si no, vuelve a desviarse, que es como llegamos a la
 * auditoría documentada en AUDITORIA.md). Acá solo se re-exportan alias con
 * los nombres que el código ya usa, más los tipos que no son de tabla
 * (respuestas de IA) que el generador no puede producir.
 */

import type {
  Database as GeneratedDatabase,
  Tables,
  TablesInsert,
  TablesUpdate,
  Enums,
} from './database.generated';

export type Database = GeneratedDatabase;

// ============================================================================
// ENUMS respaldados por un enum real de Postgres
// ============================================================================

export type RolTipo = Enums<'rol_usuario'>;
export type PlanTipo = Enums<'tipo_plan'>;
export type EstadoSuscripcion = Enums<'estado_suscripcion'>;
export type PeriodoPlan = Enums<'periodo_plan'>;
export type ObjetivoTipo = Enums<'objetivo_fitness'>;
export type TipoGeneracionIA = Enums<'tipo_generacion_ia'>;

// ============================================================================
// Columnas que en el código se tratan como enum pero en Postgres son texto
// libre (no hay un enum real detrás) — se mantienen a mano porque el resto
// de la app depende de estos valores exactos para la UI/lógica, no porque
// la base los restrinja.
// ============================================================================

export type NivelTipo = 'principiante' | 'intermedio' | 'avanzado';

export type GrupoMuscular =
  | 'pecho'
  | 'espalda'
  | 'hombros'
  | 'biceps'
  | 'triceps'
  | 'antebrazos'
  | 'abdominales'
  | 'cuadriceps'
  | 'isquiotibiales'
  | 'gluteos'
  | 'pantorrillas'
  | 'cuerpo_completo'
  | 'cardio';

export type TipoMensaje = 'texto' | 'imagen' | 'video' | 'documento';

export type AccionIA = 'generar_rutina' | 'modificar_ejercicio' | 'generar_dieta' | 'ajustar_comida';

export type Genero = 'masculino' | 'femenino' | 'otro' | 'prefiero_no_decir';

export type Idioma = 'es' | 'en';

// OJO: perfiles no tiene columna "tema" en la base real. Se mantiene el tipo
// porque nada lo usa hoy (verificado), pero no representa una columna real.
export type Tema = 'oscuro' | 'claro' | 'sistema';

export type TipoComida = 'desayuno' | 'almuerzo' | 'cena' | 'snack' | 'pre_entreno' | 'post_entreno';

export type FaseRutinaEjercicio = 'calentamiento' | 'principal' | 'estiramiento';

// ============================================================================
// TABLAS (alias sobre Tables<'...'>, generado desde el esquema real)
// ============================================================================

export type Perfil = Tables<'perfiles'>;
export type Plan = Tables<'planes'>;
export type Suscripcion = Tables<'suscripciones'>;
export type Creditos = Tables<'creditos_ciclo'>;
export type Ejercicio = Tables<'ejercicios'>;
export type Rutina = Tables<'rutinas'>;
export type RutinaEjercicio = Tables<'rutina_ejercicios'>;
export type Dieta = Tables<'dietas'>;
export type Comida = Tables<'comidas'>;
export type EntrenadorEstudiante = Tables<'entrenador_estudiante'>;
export type Mensaje = Tables<'mensajes'>;
export type EventoIA = Tables<'eventos_ia'>;
export type WebhookProcesado = Tables<'webhooks_procesados'>;
export type LogSeguridad = Tables<'logs_seguridad'>;

// NOTA: "RelacionEntrenador" y "ConfiguracionIA" (tablas relaciones_entrenador
// y configuracion_ia) se sacaron de este archivo: no existen en la base real
// y, confirmado por búsqueda en el código, ningún archivo las importa hoy
// (ver AUDITORIA.md sección 2). No hay Tables<'...'> posible para una tabla
// que no existe.

export interface Ingrediente {
  nombre: string;
  cantidad: number;
  unidad: string;
}

// ============================================================================
// TIPOS DE INSERCIÓN/ACTUALIZACIÓN (alias sobre TablesInsert/TablesUpdate)
// ============================================================================

export type PerfilInsert = TablesInsert<'perfiles'>;
export type PerfilUpdate = TablesUpdate<'perfiles'>;
export type RutinaInsert = TablesInsert<'rutinas'>;
export type RutinaUpdate = TablesUpdate<'rutinas'>;
export type DietaInsert = TablesInsert<'dietas'>;
export type DietaUpdate = TablesUpdate<'dietas'>;
export type MensajeInsert = TablesInsert<'mensajes'>;

// ============================================================================
// TIPOS PARA RESPUESTAS DE IA (no son tablas, el generador no las produce)
// ============================================================================

export interface RutinaGeneradaIA {
  nombre: string;
  descripcion: string;
  objetivo: ObjetivoTipo;
  nivel: NivelTipo;
  ejercicios: Array<{
    ejercicio_id?: string;
    nombre: string;
    grupo_muscular: GrupoMuscular;
    dia_semana: number;
    orden: number;
    series: number;
    repeticiones: string;
    peso_sugerido_kg: number | null;
    descanso_segundos: number;
    notas: string | null;
  }>;
}

export interface DietaGeneradaIA {
  nombre: string;
  descripcion: string;
  objetivo: ObjetivoTipo;
  calorias_diarias: number;
  proteinas_g: number;
  carbohidratos_g: number;
  grasas_g: number;
  comidas: Array<{
    dia_semana: number;
    tipo_comida: TipoComida;
    orden: number;
    nombre: string;
    descripcion: string;
    ingredientes: Ingrediente[];
    calorias: number;
    proteinas_g: number;
    carbohidratos_g: number;
    grasas_g: number;
  }>;
}

// ============================================================================
// TIPOS PARA FUNCIONES RPC (no son tablas)
// ============================================================================

export interface VerificarCreditosResponse {
  exito: boolean;
  error?: 'creditos_insuficientes';
  creditos_disponibles?: number;
  creditos_necesarios?: number;
  creditos_restantes?: number;
}

export interface VerificarTopeGastoResponse {
  permitido: boolean;
  razon?: 'tope_gasto_alcanzado';
  gasto_actual_centavos?: number;
  tope_centavos?: number;
  gasto_restante_centavos?: number;
}
