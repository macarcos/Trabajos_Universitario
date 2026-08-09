/**
 * Configuración de Lemon Squeezy
 * Merchant of record para pagos globales
 */

import type { PlanTipo, Plan } from '@/types/database.types';

/**
 * Limpia un valor de variable de entorno: quita espacios/saltos de linea al
 * inicio y al final. Defensivo contra copy-paste con caracteres invisibles
 * al cargar valores en el dashboard de Vercel (rompen headers HTTP y firmas
 * HMAC sin dar ningun error obvio).
 */
function limpiarEnv(valor: string | undefined): string {
  return (valor ?? '').trim();
}

/**
 * Datos de un plan tal como viven en la tabla "planes" (precio, créditos,
 * límite de estudiantes, si muestra anuncios). Esto es lo único que se
 * considera "fuente de verdad" para números — nunca se hardcodea.
 */
export type PlanCatalogo = Pick<
  Plan,
  'id' | 'clave' | 'nombre' | 'precio_mensual' | 'precio_anual' | 'creditos_mensuales' | 'max_estudiantes' | 'muestra_anuncios'
>;

/**
 * Configuración de la API de Lemon Squeezy
 */
export const LEMON_CONFIG = {
  apiUrl: 'https://api.lemonsqueezy.com/v1',
  storeId: limpiarEnv(process.env.LEMON_SQUEEZY_STORE_ID),
} as const;

/**
 * Mapeo de planes a variant IDs de Lemon Squeezy
 * Los IDs se configuran en .env después de crear los productos
 */
export const PLAN_VARIANTS: Record<
  Exclude<PlanTipo, 'gratis'>,
  { mensual: string; anual: string }
> = {
  normal: {
    mensual: limpiarEnv(process.env.LEMON_VARIANT_NORMAL_MENSUAL),
    anual: limpiarEnv(process.env.LEMON_VARIANT_NORMAL_ANUAL),
  },
  pro: {
    mensual: limpiarEnv(process.env.LEMON_VARIANT_PRO_MENSUAL),
    anual: limpiarEnv(process.env.LEMON_VARIANT_PRO_ANUAL),
  },
  premium: {
    mensual: limpiarEnv(process.env.LEMON_VARIANT_PREMIUM_MENSUAL),
    anual: limpiarEnv(process.env.LEMON_VARIANT_PREMIUM_ANUAL),
  },
  // Plan de entrenador viejo (desactivado, ver PLANES_INFO). El enum de
  // Postgres nunca pierde valores, asi que este slot sigue siendo obligatorio
  // aunque el plan ya no se venda ni aparezca en la UI.
  entrenador: {
    mensual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_MENSUAL),
    anual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_ANUAL),
  },
  entrenador_basico: {
    mensual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_BASICO_MENSUAL),
    anual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_BASICO_ANUAL),
  },
  entrenador_pro: {
    mensual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_PRO_MENSUAL),
    anual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_PRO_ANUAL),
  },
  entrenador_premium: {
    mensual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_PREMIUM_MENSUAL),
    anual: limpiarEnv(process.env.LEMON_VARIANT_ENTRENADOR_PREMIUM_ANUAL),
  },
};

/**
 * Información de planes para mostrar en la UI que NO existe como columna en
 * la tabla "planes" (nombre bilingüe, descripción de marketing, destacado, y
 * features extra sin equivalente numérico). Precio, créditos, límite de
 * estudiantes y si muestra anuncios se leen siempre de la base — ver
 * PlanCatalogo — para que nunca puedan desincronizarse de la tabla real.
 */
export const PLANES_INFO = {
  gratis: {
    nombre: { es: 'Gratis', en: 'Free' },
    descripcion: {
      es: 'Para probar la plataforma',
      en: 'To try the platform',
    },
    caracteristicasExtra: {
      es: ['Generar rutinas con IA', 'Generar dietas con IA'],
      en: ['Generate routines with AI', 'Generate diets with AI'],
    },
    destacado: false,
  },
  normal: {
    nombre: { es: 'Normal', en: 'Normal' },
    descripcion: {
      es: 'Para usuarios regulares',
      en: 'For regular users',
    },
    caracteristicasExtra: {
      es: ['Rutinas ilimitadas guardadas', 'Dietas ilimitadas guardadas'],
      en: ['Unlimited saved routines', 'Unlimited saved diets'],
    },
    destacado: false,
  },
  pro: {
    nombre: { es: 'Pro', en: 'Pro' },
    descripcion: {
      es: 'Para entusiastas del fitness',
      en: 'For fitness enthusiasts',
    },
    caracteristicasExtra: {
      es: ['Rutinas ilimitadas guardadas', 'Dietas ilimitadas guardadas', 'Soporte prioritario'],
      en: ['Unlimited saved routines', 'Unlimited saved diets', 'Priority support'],
    },
    destacado: true,
  },
  premium: {
    nombre: { es: 'Premium', en: 'Premium' },
    descripcion: {
      es: 'Para usuarios intensivos',
      en: 'For power users',
    },
    caracteristicasExtra: {
      es: ['Todo lo de Pro', 'Acceso anticipado a nuevas funciones'],
      en: ['Everything in Pro', 'Early access to new features'],
    },
    destacado: false,
  },
  entrenador: {
    nombre: { es: 'Entrenador', en: 'Trainer' },
    descripcion: {
      es: 'Para profesionales del fitness',
      en: 'For fitness professionals',
    },
    caracteristicasExtra: {
      es: ['Panel de gestión de clientes', 'Chat con estudiantes', 'Crear rutinas para clientes'],
      en: ['Client management panel', 'Chat with students', 'Create routines for clients'],
    },
    destacado: false,
  },
  // Niveles nuevos del plan de entrenador (ver planes.clave). El plan viejo
  // "entrenador" de arriba queda desactivado en la base pero se mantiene acá
  // sin tocar por si alguna suscripción vieja todavía lo referencia.
  entrenador_basico: {
    nombre: { es: 'Entrenador Básico', en: 'Trainer Basic' },
    descripcion: {
      es: 'Para empezar a entrenar clientes',
      en: 'To start training clients',
    },
    caracteristicasExtra: {
      es: [],
      en: [],
    },
    destacado: false,
  },
  entrenador_pro: {
    nombre: { es: 'Entrenador Pro', en: 'Trainer Pro' },
    descripcion: {
      es: 'Para hacer crecer tu negocio',
      en: 'To grow your business',
    },
    caracteristicasExtra: {
      es: [],
      en: [],
    },
    destacado: true,
  },
  entrenador_premium: {
    nombre: { es: 'Entrenador Premium', en: 'Trainer Premium' },
    descripcion: {
      es: 'Para profesionales establecidos',
      en: 'For established professionals',
    },
    caracteristicasExtra: {
      es: ['Soporte prioritario'],
      en: ['Priority support'],
    },
    destacado: false,
  },
} as const;

/**
 * Tipos de eventos de webhook de Lemon Squeezy
 */
export type LemonWebhookEvent =
  | 'subscription_created'
  | 'subscription_updated'
  | 'subscription_cancelled'
  | 'subscription_resumed'
  | 'subscription_expired'
  | 'subscription_paused'
  | 'subscription_unpaused'
  | 'subscription_payment_success'
  | 'subscription_payment_failed'
  | 'subscription_payment_recovered'
  | 'order_created'
  | 'order_refunded';

/**
 * Estados de suscripción de Lemon Squeezy
 */
export type LemonSubscriptionStatus =
  | 'on_trial'
  | 'active'
  | 'paused'
  | 'past_due'
  | 'unpaid'
  | 'cancelled'
  | 'expired';

/**
 * Mapeo de estados de Lemon Squeezy a estados internos
 */
export function mapearEstadoSuscripcion(
  estadoLemon: LemonSubscriptionStatus
): 'activa' | 'cancelada' | 'pausada' | 'vencida' | 'periodo_prueba' {
  const mapeo: Record<LemonSubscriptionStatus, 'activa' | 'cancelada' | 'pausada' | 'vencida' | 'periodo_prueba'> = {
    on_trial: 'activa',
    active: 'activa',
    paused: 'pausada',
    past_due: 'vencida',
    unpaid: 'vencida',
    cancelled: 'cancelada',
    expired: 'vencida',
  };
  return mapeo[estadoLemon];
}
