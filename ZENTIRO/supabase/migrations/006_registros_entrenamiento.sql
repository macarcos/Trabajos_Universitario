-- ============================================================================
-- TABLA: REGISTROS_ENTRENAMIENTO
-- Historial real de series completadas en el modo Entrenar (progreso del usuario)
-- ============================================================================

CREATE TABLE registros_entrenamiento (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  id_perfil UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,

  -- Nullable + SET NULL: si se borra la rutina o el ejercicio del catálogo, el
  -- historial de entrenamiento del usuario no se pierde.
  id_rutina UUID REFERENCES rutinas(id) ON DELETE SET NULL,
  id_ejercicio UUID REFERENCES ejercicios(id) ON DELETE SET NULL,

  numero_serie INTEGER NOT NULL CHECK (numero_serie > 0),
  repeticiones_hechas INTEGER NOT NULL CHECK (repeticiones_hechas >= 0),
  peso_usado_kg DECIMAL(6,2),

  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_registros_entrenamiento_perfil ON registros_entrenamiento(id_perfil, creado_en DESC);
CREATE INDEX idx_registros_entrenamiento_rutina ON registros_entrenamiento(id_rutina);

-- RLS: cada usuario solo puede ver/crear sus propios registros
ALTER TABLE registros_entrenamiento ENABLE ROW LEVEL SECURITY;

CREATE POLICY "registro_entrenamiento_ver_propio" ON registros_entrenamiento
  FOR SELECT USING (auth.uid() = id_perfil);

CREATE POLICY "registro_entrenamiento_crear_propio" ON registros_entrenamiento
  FOR INSERT WITH CHECK (auth.uid() = id_perfil);
