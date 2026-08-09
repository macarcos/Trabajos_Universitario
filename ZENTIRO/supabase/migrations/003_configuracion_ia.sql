-- ============================================================================
-- CONFIGURACIÓN: COSTOS DE IA Y CONSTANTES
-- Tabla de referencia para calcular costos de tokens a créditos
-- ============================================================================

-- ============================================================================
-- TABLA: CONFIGURACION_IA
-- Costos y configuración del sistema de IA
-- ============================================================================

CREATE TABLE configuracion_ia (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clave TEXT UNIQUE NOT NULL,
  valor JSONB NOT NULL,
  descripcion TEXT,
  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Solo admins pueden ver/modificar configuración
ALTER TABLE configuracion_ia ENABLE ROW LEVEL SECURITY;

CREATE POLICY "config_ia_admin_ver" ON configuracion_ia
  FOR SELECT USING (es_admin(auth.uid()));

CREATE POLICY "config_ia_admin_modificar" ON configuracion_ia
  FOR ALL USING (es_admin(auth.uid()));

-- ============================================================================
-- CONFIGURACIÓN INICIAL
-- ============================================================================

INSERT INTO configuracion_ia (clave, valor, descripcion) VALUES

-- Costos por token (en centavos de dólar por 1000 tokens)
-- GPT-4o-mini: $0.15/1M input, $0.60/1M output (julio 2024)
(
  'costos_modelo',
  '{
    "gpt-4o-mini": {
      "input_por_millon": 15,
      "output_por_millon": 60
    },
    "gpt-4o": {
      "input_por_millon": 250,
      "output_por_millon": 1000
    }
  }',
  'Costos por millón de tokens para cada modelo (en centavos USD)'
),

-- Costos de acciones en créditos (lo que ve el usuario)
(
  'costos_acciones',
  '{
    "generar_rutina": 10,
    "modificar_ejercicio": 2,
    "generar_dieta": 15,
    "ajustar_comida": 3
  }',
  'Créditos que se cobran al usuario por cada acción'
),

-- Tokens estimados por acción (para cálculo de costos)
(
  'tokens_estimados',
  '{
    "generar_rutina": {
      "prompt": 1500,
      "respuesta": 2000
    },
    "modificar_ejercicio": {
      "prompt": 800,
      "respuesta": 500
    },
    "generar_dieta": {
      "prompt": 2000,
      "respuesta": 3000
    },
    "ajustar_comida": {
      "prompt": 600,
      "respuesta": 400
    }
  }',
  'Estimación de tokens por acción para calcular costos'
),

-- Modelo predeterminado
(
  'modelo_activo',
  '"gpt-4o-mini"',
  'Modelo de OpenAI activo para las llamadas'
),

-- Límites de seguridad
(
  'limites_seguridad',
  '{
    "max_tokens_respuesta": 4000,
    "temperatura": 0.7,
    "max_reintentos": 2,
    "timeout_segundos": 30
  }',
  'Límites de seguridad para llamadas a la IA'
);

-- ============================================================================
-- FUNCIÓN: CALCULAR COSTO DE LLAMADA
-- Calcula el costo real en centavos de una llamada a la IA
-- ============================================================================

CREATE OR REPLACE FUNCTION calcular_costo_ia(
  p_tokens_prompt INTEGER,
  p_tokens_respuesta INTEGER,
  p_modelo TEXT DEFAULT 'gpt-4o-mini'
)
RETURNS DECIMAL AS $$
DECLARE
  v_costos JSONB;
  v_costo_input DECIMAL;
  v_costo_output DECIMAL;
BEGIN
  -- Obtener costos del modelo
  SELECT (valor -> p_modelo)
  INTO v_costos
  FROM configuracion_ia
  WHERE clave = 'costos_modelo';

  IF v_costos IS NULL THEN
    RAISE EXCEPTION 'Modelo % no encontrado en configuración', p_modelo;
  END IF;

  -- Calcular costo (centavos por millón de tokens)
  v_costo_input := (p_tokens_prompt::DECIMAL / 1000000) * (v_costos->>'input_por_millon')::DECIMAL;
  v_costo_output := (p_tokens_respuesta::DECIMAL / 1000000) * (v_costos->>'output_por_millon')::DECIMAL;

  RETURN v_costo_input + v_costo_output;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================================
-- FUNCIÓN: OBTENER CREDITOS POR ACCION
-- Devuelve los créditos que cuesta una acción
-- ============================================================================

CREATE OR REPLACE FUNCTION obtener_creditos_accion(p_accion accion_ia)
RETURNS INTEGER AS $$
DECLARE
  v_creditos INTEGER;
BEGIN
  SELECT (valor ->> p_accion::TEXT)::INTEGER
  INTO v_creditos
  FROM configuracion_ia
  WHERE clave = 'costos_acciones';

  IF v_creditos IS NULL THEN
    RAISE EXCEPTION 'Acción % no encontrada en configuración', p_accion;
  END IF;

  RETURN v_creditos;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================================
-- FUNCIÓN: VERIFICAR TOPE DE GASTO
-- Verifica si el usuario puede hacer una llamada según su tope de gasto
-- ============================================================================

CREATE OR REPLACE FUNCTION verificar_tope_gasto(
  p_usuario_id UUID,
  p_costo_estimado_centavos DECIMAL
)
RETURNS JSONB AS $$
DECLARE
  v_tope INTEGER;
  v_gasto_actual INTEGER;
BEGIN
  SELECT tope_gasto_ia_centavos, gasto_ia_centavos_mes
  INTO v_tope, v_gasto_actual
  FROM creditos
  WHERE usuario_id = p_usuario_id;

  IF v_gasto_actual + p_costo_estimado_centavos > v_tope THEN
    RETURN jsonb_build_object(
      'permitido', FALSE,
      'razon', 'tope_gasto_alcanzado',
      'gasto_actual_centavos', v_gasto_actual,
      'tope_centavos', v_tope
    );
  END IF;

  RETURN jsonb_build_object(
    'permitido', TRUE,
    'gasto_restante_centavos', v_tope - v_gasto_actual
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================================
-- VISTA: ESTADÍSTICAS DE CONSUMO DE IA (Para Admin)
-- ============================================================================

CREATE OR REPLACE VIEW vista_estadisticas_ia AS
SELECT
  DATE_TRUNC('day', l.creado_en) AS fecha,
  l.accion,
  COUNT(*) AS total_llamadas,
  SUM(l.tokens_totales) AS total_tokens,
  SUM(l.costo_centavos) AS total_costo_centavos,
  SUM(l.creditos_cobrados) AS total_creditos,
  AVG(l.tokens_totales) AS promedio_tokens,
  COUNT(CASE WHEN l.exitoso THEN 1 END) AS exitosas,
  COUNT(CASE WHEN NOT l.exitoso THEN 1 END) AS fallidas
FROM logs_ia l
GROUP BY DATE_TRUNC('day', l.creado_en), l.accion
ORDER BY fecha DESC, accion;

-- Solo admins pueden ver estadísticas
GRANT SELECT ON vista_estadisticas_ia TO authenticated;

-- ============================================================================
-- VISTA: RESUMEN DE CRÉDITOS POR PLAN (Para Admin)
-- ============================================================================

CREATE OR REPLACE VIEW vista_creditos_por_plan AS
SELECT
  pl.nombre AS plan,
  COUNT(c.id) AS total_usuarios,
  SUM(c.creditos_totales_mes - c.creditos_disponibles) AS creditos_usados,
  SUM(c.creditos_totales_mes) AS creditos_asignados,
  ROUND(AVG(c.creditos_totales_mes - c.creditos_disponibles), 2) AS promedio_uso,
  SUM(c.gasto_ia_centavos_mes)::INTEGER AS gasto_real_centavos,
  SUM(c.tope_gasto_ia_centavos)::INTEGER AS tope_total_centavos
FROM creditos c
JOIN suscripciones s ON c.usuario_id = s.usuario_id AND s.estado = 'activa'
JOIN planes pl ON s.plan_id = pl.id
GROUP BY pl.nombre
ORDER BY pl.nombre;

GRANT SELECT ON vista_creditos_por_plan TO authenticated;

-- ============================================================================
-- COMENTARIOS
-- ============================================================================

COMMENT ON TABLE configuracion_ia IS 'Configuración centralizada del sistema de IA';
COMMENT ON FUNCTION calcular_costo_ia IS 'Calcula el costo real de una llamada en centavos';
COMMENT ON FUNCTION obtener_creditos_accion IS 'Devuelve créditos que cuesta una acción de IA';
COMMENT ON FUNCTION verificar_tope_gasto IS 'Verifica si usuario puede hacer llamada según su tope';
