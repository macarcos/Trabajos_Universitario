-- ============================================================================
-- Código de invitación de entrenador + RLS para entrenador_estudiante
-- ============================================================================
-- NOTA IMPORTANTE DE ESQUEMA: la tabla real de vínculo entrenador-estudiante es
-- "entrenador_estudiante" (id, id_entrenador, id_estudiante, creado_en), NO
-- "relaciones_entrenador" (esa tabla, referenciada en migraciones viejas y en
-- código viejo de invitarEstudianteAction/aceptarInvitacionAction/chat, no
-- existe en la base real). Este cambio usa la tabla real.

-- 1. Columna para el código de invitación del entrenador: fijo y permanente.
ALTER TABLE perfiles
  ADD COLUMN IF NOT EXISTS codigo_invitacion TEXT UNIQUE;

-- 2. Generador de código corto y legible (sin O/0, I/1 para evitar confusiones
-- al compartirlo de palabra o por chat).
CREATE OR REPLACE FUNCTION generar_codigo_aleatorio(longitud INT)
RETURNS TEXT AS $$
DECLARE
  caracteres TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  resultado TEXT := '';
  i INT;
BEGIN
  FOR i IN 1..longitud LOOP
    resultado := resultado || substr(caracteres, floor(random() * length(caracteres) + 1)::int, 1);
  END LOOP;
  RETURN resultado;
END;
$$ LANGUAGE plpgsql;

-- 3. Trigger: genera el código UNA sola vez, la primera vez que un perfil pasa
-- a ser (o ya es) entrenador y todavía no tiene código. Si ya tiene código
-- guardado, esta condición es falsa para siempre y el trigger nunca lo vuelve
-- a tocar — es permanente de por vida, sin importar cuántas veces se actualice
-- el perfil después (cambios de peso, nombre, etc. no lo afectan).
CREATE OR REPLACE FUNCTION generar_codigo_invitacion_entrenador()
RETURNS TRIGGER AS $$
DECLARE
  nuevo_codigo TEXT;
  intentos INT := 0;
BEGIN
  IF NEW.rol = 'entrenador' AND NEW.codigo_invitacion IS NULL THEN
    LOOP
      nuevo_codigo := 'FIT-' || generar_codigo_aleatorio(4);
      intentos := intentos + 1;
      EXIT WHEN NOT EXISTS (SELECT 1 FROM perfiles WHERE codigo_invitacion = nuevo_codigo) OR intentos > 20;
    END LOOP;
    NEW.codigo_invitacion := nuevo_codigo;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_generar_codigo_invitacion ON perfiles;
CREATE TRIGGER tr_generar_codigo_invitacion
  BEFORE INSERT OR UPDATE ON perfiles
  FOR EACH ROW
  EXECUTE FUNCTION generar_codigo_invitacion_entrenador();

-- 4. Backfill: entrenadores que ya existieran antes de esta migración
DO $$
DECLARE
  fila RECORD;
  nuevo_codigo TEXT;
  intentos INT;
BEGIN
  FOR fila IN SELECT id FROM perfiles WHERE rol = 'entrenador' AND codigo_invitacion IS NULL LOOP
    intentos := 0;
    LOOP
      nuevo_codigo := 'FIT-' || generar_codigo_aleatorio(4);
      intentos := intentos + 1;
      EXIT WHEN NOT EXISTS (SELECT 1 FROM perfiles WHERE codigo_invitacion = nuevo_codigo) OR intentos > 20;
    END LOOP;
    UPDATE perfiles SET codigo_invitacion = nuevo_codigo WHERE id = fila.id;
  END LOOP;
END $$;

-- 5. RLS de entrenador_estudiante (cada lado del vínculo ve/crea/borra el suyo)
ALTER TABLE entrenador_estudiante ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "entrenador_estudiante_ver_propio" ON entrenador_estudiante;
CREATE POLICY "entrenador_estudiante_ver_propio" ON entrenador_estudiante
  FOR SELECT USING (auth.uid() = id_entrenador OR auth.uid() = id_estudiante);

DROP POLICY IF EXISTS "entrenador_estudiante_crear_propio" ON entrenador_estudiante;
CREATE POLICY "entrenador_estudiante_crear_propio" ON entrenador_estudiante
  FOR INSERT WITH CHECK (auth.uid() = id_estudiante OR auth.uid() = id_entrenador);

DROP POLICY IF EXISTS "entrenador_estudiante_borrar_propio" ON entrenador_estudiante;
CREATE POLICY "entrenador_estudiante_borrar_propio" ON entrenador_estudiante
  FOR DELETE USING (auth.uid() = id_entrenador OR auth.uid() = id_estudiante);

COMMENT ON COLUMN perfiles.codigo_invitacion IS 'Código único y permanente del entrenador para que estudiantes se unan (ej. FIT-A4X9). Se genera una sola vez (trigger), nunca se regenera.';
