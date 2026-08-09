-- Cambia el idioma por defecto de los perfiles nuevos a inglés (público objetivo: EE.UU.)
-- No afecta filas existentes: ya tienen 'es' grabado explícitamente por el DEFAULT anterior.

ALTER TABLE perfiles ALTER COLUMN idioma SET DEFAULT 'en';
