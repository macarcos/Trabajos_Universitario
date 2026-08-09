-- ============================================================================
-- Agrega 'resistencia' y 'flexibilidad' al enum objetivo_fitness
-- ============================================================================
-- El código (onboarding, generación de rutinas/dietas con IA, UI de rutinas)
-- ya ofrece estos 2 objetivos además de los 5 que hoy tiene el enum real
-- (perder_grasa, ganar_musculo, mantener, recomposicion, perder_peso). En vez
-- de sacarlos del código, se agregan al enum — se decide conservar los 5
-- valores actuales y sumar estos 2, sin quitar ninguno.
--
-- Aditivo: ADD VALUE IF NOT EXISTS, ningún DROP, no se toca ningún valor
-- existente del enum ni ninguna otra tabla/columna.
--
-- OJO Postgres: un valor de enum agregado con ALTER TYPE ... ADD VALUE no se
-- puede usar (ej. en un WHERE, un CAST, o un INSERT/UPDATE que lo escriba)
-- dentro de la MISMA transacción en la que se agregó — hay que confirmar esa
-- transacción antes de que el valor nuevo quede disponible para usarse. Por
-- eso cada ADD VALUE va como su propio statement, y esta migración no hace
-- nada más que agregarlos (no los usa en el mismo script).

ALTER TYPE objetivo_fitness ADD VALUE IF NOT EXISTS 'resistencia';

ALTER TYPE objetivo_fitness ADD VALUE IF NOT EXISTS 'flexibilidad';
