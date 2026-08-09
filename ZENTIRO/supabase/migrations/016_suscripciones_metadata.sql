-- ============================================================================
-- Agrega suscripciones.metadata
-- ============================================================================
-- El código (src/lib/pagos/webhook-handler.ts y src/lib/pagos/suscripciones.ts)
-- ya guarda/lee datos propios de Lemon Squeezy en un campo "metadata" de la
-- suscripción (variant_id, customer_id, product_name, variant_name, y
-- customer_portal_url — este último es el que se le muestra al usuario como
-- link "Gestionar suscripción"). Esa columna no existe en la base real
-- (ver AUDITORIA.md / plan del Bloque 3). Esta migración solo la agrega.
--
-- Aditivo: ADD COLUMN IF NOT EXISTS, ningún DROP, no se toca ninguna otra
-- columna de suscripciones ni ninguna otra tabla.

ALTER TABLE suscripciones
  ADD COLUMN IF NOT EXISTS metadata JSONB;

COMMENT ON COLUMN suscripciones.metadata IS 'Datos propios del proveedor de pago (Lemon Squeezy): variant_id, customer_id, product_name, variant_name, customer_portal_url. Ver src/lib/pagos/webhook-handler.ts::procesarSuscripcionActiva.';
