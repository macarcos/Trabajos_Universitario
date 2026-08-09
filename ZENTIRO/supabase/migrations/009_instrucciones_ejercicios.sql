-- ============================================================================
-- Instrucciones de ejecución por ejercicio
-- ============================================================================
-- Se guarda a nivel de "ejercicios" (catálogo), no por rutina: cómo se ejecuta
-- un ejercicio no depende de en qué rutina aparece, así que guardarlo acá evita
-- duplicar el mismo texto en cada rutina que lo use y permite reusarlo sin
-- volver a pagarle a la IA por generarlo cada vez.
--
-- Prioridad de contenido: si el ejercicio viene del catálogo de wger, se puede
-- rellenar con la descripción original de wger (ver scripts/seed-ejercicios.mjs
-- y scripts/backfill-instrucciones.mjs); si no la tiene, la IA la genera la
-- primera vez que ese ejercicio aparece en una rutina y la app la guarda acá.

ALTER TABLE ejercicios
  ADD COLUMN instrucciones TEXT;

COMMENT ON COLUMN ejercicios.instrucciones IS 'Cómo ejecutar el ejercicio: posición inicial, movimiento paso a paso y consejo/error común a evitar. Viene de wger si está disponible, o la genera la IA la primera vez que se usa.';
