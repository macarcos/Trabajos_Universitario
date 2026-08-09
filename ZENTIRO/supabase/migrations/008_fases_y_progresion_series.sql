-- ============================================================================
-- Estructura de rutina por fases + progresión de peso por serie
-- ============================================================================
-- Hoy "rutina_ejercicios" guarda un único peso_sugerido_kg por ejercicio (para
-- todas sus series) y no distingue calentamiento/principal/estiramiento. Para
-- que la IA arme rutinas con progresión de peso ascendente por serie y con
-- fases reales (calentamiento -> principal -> estiramiento), se agregan dos
-- columnas nuevas. peso_sugerido_kg NO se elimina: se sigue usando como el
-- peso "de referencia" del ejercicio (el de la serie de trabajo principal),
-- para no romper nada que ya lo lea.

-- Fase dentro de la rutina
CREATE TYPE fase_rutina_ejercicio AS ENUM ('calentamiento', 'principal', 'estiramiento');

ALTER TABLE rutina_ejercicios
  ADD COLUMN fase fase_rutina_ejercicio NOT NULL DEFAULT 'principal';

-- Progresión de peso por serie: un array paralelo a "series", ej. para 4 series
-- con progresión ascendente: {10, 15, 20, 20}. NULL cuando el ejercicio no usa
-- peso externo (bodyweight) o no aplica progresión (cardio, estiramientos).
ALTER TABLE rutina_ejercicios
  ADD COLUMN pesos_series DECIMAL(6,2)[];

COMMENT ON COLUMN rutina_ejercicios.fase IS 'Fase de la rutina a la que pertenece este ejercicio: calentamiento, principal o estiramiento';
COMMENT ON COLUMN rutina_ejercicios.pesos_series IS 'Peso sugerido por cada serie, en orden (progresión ascendente típica). NULL si no aplica (bodyweight, cardio, etc). peso_sugerido_kg sigue siendo el peso de referencia/serie de trabajo.';
