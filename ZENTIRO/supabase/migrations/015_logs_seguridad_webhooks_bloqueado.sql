-- ============================================================================
-- Restaura logs_seguridad, webhooks_procesados y perfiles.bloqueado
-- ============================================================================
-- Estas dos tablas y esta columna estaban definidas en 001_esquema_inicial.sql
-- pero NO existen en la base real (confirmado vía introspección de la API de
-- Supabase: PGRST205 / "could not find the table"; y 42703 / "column
-- perfiles.bloqueado does not exist" — la base en vivo se desvió de las
-- migraciones trackeadas en algún punto. Ver AUDITORIA.md, sección 2).
--
-- El código YA usa estas tres cosas activamente y hoy falla en silencio:
--   - src/app/actions/auth.ts          (6 inserts a logs_seguridad)
--   - src/app/actions/admin.ts         (4 inserts a logs_seguridad, lee/escribe
--                                        perfiles.bloqueado)
--   - src/lib/pagos/suscripciones.ts   (1 insert a logs_seguridad)
--   - src/lib/pagos/webhook-handler.ts (webhooks_procesados: idempotencia;
--                                        1 insert a logs_seguridad)
--
-- Todo es aditivo: CREATE TABLE IF NOT EXISTS / ADD COLUMN IF NOT EXISTS en
-- todos lados, ningún DROP, no se toca ninguna otra tabla ni dato existente.
--
-- NOTA: la función es_admin(uuid) que 001_esquema_inicial.sql usaba en sus
-- políticas de estas mismas tablas TAMPOCO existe en la base real (confirmado
-- por RPC: PGRST202 / "could not find the function"). Para no crear nada
-- fuera de lo pedido, las políticas de acá hacen un EXISTS inline contra
-- perfiles en vez de depender de esa función.

-- ============================================================================
-- 1. TABLA: webhooks_procesados
-- Idempotencia de webhooks de Lemon Squeezy (evita procesar el mismo evento
-- dos veces si el proveedor reintenta la entrega).
-- ============================================================================

CREATE TABLE IF NOT EXISTS webhooks_procesados (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proveedor TEXT NOT NULL,
  evento_id TEXT NOT NULL,
  tipo_evento TEXT NOT NULL,
  procesado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT webhook_unico UNIQUE (proveedor, evento_id)
);

CREATE INDEX IF NOT EXISTS idx_webhooks_evento ON webhooks_procesados(proveedor, evento_id);

ALTER TABLE webhooks_procesados ENABLE ROW LEVEL SECURITY;

-- Solo admins pueden ver webhooks procesados
DROP POLICY IF EXISTS "webhooks_admin_ver" ON webhooks_procesados;
CREATE POLICY "webhooks_admin_ver" ON webhooks_procesados
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM perfiles
      WHERE perfiles.id = auth.uid() AND perfiles.rol = 'admin'
    )
  );

-- Sin política de INSERT/UPDATE/DELETE a propósito: con RLS activado y sin
-- política, anon/authenticated quedan bloqueados por defecto. Todo el código
-- que escribe acá usa createServiceClient() (service_role), que bypassea RLS
-- (ver src/lib/pagos/webhook-handler.ts).

-- ============================================================================
-- 2. TABLA: logs_seguridad
-- Auditoría de eventos de seguridad (login, registro, cambios de rol,
-- bloqueos, etc.). Son eventos del sistema, no datos del usuario — por eso
-- solo el admin los puede leer, ni siquiera el dueño del evento.
-- ============================================================================

CREATE TABLE IF NOT EXISTS logs_seguridad (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID REFERENCES perfiles(id) ON DELETE SET NULL,

  evento TEXT NOT NULL,
  -- TEXT y no INET a propósito: src/app/actions/auth.ts::obtenerIP() puede
  -- devolver el string literal 'unknown' cuando no hay headers de proxy
  -- (x-forwarded-for / x-real-ip ausentes), lo cual no es un valor válido
  -- para el tipo INET y rompería el insert.
  ip_address TEXT,
  user_agent TEXT,
  detalles JSONB,

  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logs_seguridad_usuario ON logs_seguridad(usuario_id);
CREATE INDEX IF NOT EXISTS idx_logs_seguridad_evento ON logs_seguridad(evento);
CREATE INDEX IF NOT EXISTS idx_logs_seguridad_fecha ON logs_seguridad(creado_en DESC);

ALTER TABLE logs_seguridad ENABLE ROW LEVEL SECURITY;

-- Solo admins pueden ver logs de seguridad
DROP POLICY IF EXISTS "logs_seguridad_admin_ver" ON logs_seguridad;
CREATE POLICY "logs_seguridad_admin_ver" ON logs_seguridad
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM perfiles
      WHERE perfiles.id = auth.uid() AND perfiles.rol = 'admin'
    )
  );

-- Sin política de INSERT/UPDATE/DELETE a propósito, mismo motivo que
-- webhooks_procesados. Todos los inserts (auth.ts, admin.ts, suscripciones.ts,
-- webhook-handler.ts) usan createServiceClient().

-- ============================================================================
-- 3. COLUMNA: perfiles.bloqueado
-- Usada por src/app/actions/admin.ts::toggleBloqueoUsuarioAction para
-- bloquear/desbloquear usuarios desde el panel admin.
-- ============================================================================

ALTER TABLE perfiles
  ADD COLUMN IF NOT EXISTS bloqueado BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN perfiles.bloqueado IS 'Bloqueo manual por un admin (src/app/actions/admin.ts::toggleBloqueoUsuarioAction). Esta migración solo agrega la columna: que un login/middleware efectivamente rechace a un usuario bloqueado es responsabilidad del código de aplicación, no está implementado todavía.';
