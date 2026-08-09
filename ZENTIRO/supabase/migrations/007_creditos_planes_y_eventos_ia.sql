-- ============================================================================
-- PARTE 2: Actualizar créditos mensuales de los planes
-- (precios ya coinciden con lo pedido, solo cambian los créditos de normal/pro/premium)
-- ============================================================================

UPDATE planes SET creditos_mensuales = 20   WHERE clave = 'gratis';
UPDATE planes SET creditos_mensuales = 250  WHERE clave = 'normal';
UPDATE planes SET creditos_mensuales = 600  WHERE clave = 'pro';
UPDATE planes SET creditos_mensuales = 1200 WHERE clave = 'premium';

-- ============================================================================
-- PARTE 3: Habilitar eventos_ia para las 4 acciones de IA
-- El enum tipo_generacion_ia hoy solo admite 'rutina' y 'dieta'; se agregan los
-- dos valores que faltan para poder registrar también modificar_ejercicio y
-- ajustar_comida (el código ya está preparado para usarlos).
-- ============================================================================

ALTER TYPE tipo_generacion_ia ADD VALUE IF NOT EXISTS 'ejercicio';
ALTER TYPE tipo_generacion_ia ADD VALUE IF NOT EXISTS 'comida';
