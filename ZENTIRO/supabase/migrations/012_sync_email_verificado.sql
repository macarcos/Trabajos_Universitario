-- ============================================================================
-- Sincronizar perfiles.email_verificado con la fuente real: auth.users.email_confirmed_at
-- ============================================================================
-- Bug reportado: al confirmar el email, Supabase SÍ marca auth.users.email_confirmed_at,
-- pero perfiles.email_verificado se quedaba en false (nada la actualizaba de forma
-- confiable: dependía de que /auth/callback recibiera un query param "type=signup"
-- que no siempre llega según el flujo de confirmación usado). El usuario quedaba
-- en loop en "Verifica tu email" aunque ya estaba verificado.
--
-- La app ahora lee user.email_confirmed_at directamente donde es posible (fuente
-- real). Este trigger es la segunda capa de defensa: mantiene perfiles.email_verificado
-- sincronizado automáticamente para todo lo demás que solo tiene la fila de perfiles
-- a mano (ej. creditos.ts, paneles admin), sin importar qué flujo confirmó el email
-- (link de confirmación, OTP, magic link, o marcado manual desde el dashboard de Supabase).

CREATE OR REPLACE FUNCTION sincronizar_email_verificado()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    UPDATE perfiles SET email_verificado = true WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_sincronizar_email_verificado ON auth.users;
CREATE TRIGGER tr_sincronizar_email_verificado
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION sincronizar_email_verificado();

-- Backfill: arregla de una a cualquier usuario que ya esté atrapado en el loop
-- hoy (ya confirmado en auth.users, pero con perfiles.email_verificado en false).
UPDATE perfiles p
SET email_verificado = true
FROM auth.users u
WHERE p.id = u.id
  AND u.email_confirmed_at IS NOT NULL
  AND p.email_verificado = false;

COMMENT ON FUNCTION sincronizar_email_verificado IS 'Mantiene perfiles.email_verificado en sync con auth.users.email_confirmed_at (fuente real de verificación)';
