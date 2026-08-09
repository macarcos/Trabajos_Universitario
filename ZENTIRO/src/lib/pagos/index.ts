/**
 * Módulo de pagos con Lemon Squeezy
 * Exporta todas las funciones de gestión de suscripciones y pagos
 */

// Configuración
export {
  LEMON_CONFIG,
  PLAN_VARIANTS,
  PLANES_INFO,
  mapearEstadoSuscripcion,
  type LemonWebhookEvent,
  type LemonSubscriptionStatus,
} from './config';

// Cliente de Lemon Squeezy
export {
  crearCheckout,
  obtenerSuscripcion,
  cancelarSuscripcion,
  pausarSuscripcion,
  reanudarSuscripcion,
  obtenerUrlPortalCliente,
} from './lemon-squeezy';

// Gestión de suscripciones
export {
  obtenerSuscripcionActiva,
  obtenerHistorialSuscripciones,
  cancelarSuscripcionUsuario,
  pausarSuscripcionUsuario,
  reanudarSuscripcionUsuario,
  tienePlanPago,
  debeVerAnuncios,
  crearSuscripcionGratis,
} from './suscripciones';

// Webhook handler
export {
  verificarFirmaWebhook,
  procesarWebhook,
} from './webhook-handler';
