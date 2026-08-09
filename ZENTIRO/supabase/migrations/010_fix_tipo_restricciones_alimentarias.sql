-- ============================================================================
-- Fix: perfiles.restricciones_alimentarias estaba guardado como TEXT plano
-- ============================================================================
-- Toda la app (onboarding, dietas/nueva) trata esta columna como un array de
-- strings (string[]), pero en la base real es TEXT: cuando el cliente manda un
-- array real (ej. ["vegetariano","sin_gluten"]), PostgREST lo serializa a JSON
-- y Postgres lo guarda como el STRING literal '["vegetariano","sin_gluten"]'
-- en vez de un array. Al leerlo de vuelta, la app recibe ese string (no un
-- array), y si se reenvía tal cual a /api/ai/generar-dieta, Zod lo rechaza
-- ("Expected array, received string") — ese es el bug reportado de "Datos
-- inválidos" al generar una dieta.
--
-- El texto ya guardado hoy es JSON válido (ej. '[]', '["vegetariano"]'), así
-- que el cast a jsonb funciona directo sin perder datos.

ALTER TABLE perfiles
  ALTER COLUMN restricciones_alimentarias TYPE jsonb
  USING (
    CASE
      WHEN restricciones_alimentarias IS NULL OR restricciones_alimentarias = '' THEN '[]'::jsonb
      ELSE restricciones_alimentarias::jsonb
    END
  );

ALTER TABLE perfiles
  ALTER COLUMN restricciones_alimentarias SET DEFAULT '[]'::jsonb;

COMMENT ON COLUMN perfiles.restricciones_alimentarias IS 'Array de restricciones alimentarias (ej. ["vegetariano","sin_gluten"]). jsonb: Supabase lo devuelve como array real de JS, no como string.';
