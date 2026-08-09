-- ============================================================================
-- Biblioteca de rutinas del entrenador (plantillas reutilizables)
-- ============================================================================
-- Una rutina "plantilla" es una rutina que el entrenador arma una sola vez y
-- guarda en su biblioteca (id_perfil = el propio entrenador, asignada_por =
-- NULL, es_plantilla = true). Al "enviarla" a un estudiante se crea una COPIA
-- independiente (id_perfil = el estudiante, asignada_por = el entrenador,
-- es_plantilla = false, plantilla_origen_id = la plantilla original) — la
-- plantilla nunca se borra ni se modifica al enviarla, y se puede reenviar a
-- infinitos estudiantes.

ALTER TABLE rutinas
  ADD COLUMN IF NOT EXISTS es_plantilla BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE rutinas
  ADD COLUMN IF NOT EXISTS plantilla_origen_id UUID REFERENCES rutinas(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_rutinas_plantillas ON rutinas(id_perfil, es_plantilla) WHERE es_plantilla = true;
CREATE INDEX IF NOT EXISTS idx_rutinas_plantilla_origen ON rutinas(plantilla_origen_id) WHERE plantilla_origen_id IS NOT NULL;

COMMENT ON COLUMN rutinas.es_plantilla IS 'true = rutina de biblioteca del entrenador (reutilizable, no asignada a nadie en particular)';
COMMENT ON COLUMN rutinas.plantilla_origen_id IS 'Si esta rutina se creó enviando una plantilla a un estudiante, apunta a la plantilla original de la biblioteca (para saber a quién se le envió cada plantilla)';
