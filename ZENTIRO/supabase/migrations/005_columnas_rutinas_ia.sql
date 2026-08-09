-- Reconcilia las tablas rutinas / rutina_ejercicios con el esquema de 001_esquema_inicial.sql.
-- La base de datos en vivo quedó desalineada de esa migración (le faltan columnas que el
-- código de generación con IA ya asume que existen). Todo es idempotente (IF NOT EXISTS),
-- se puede correr las veces que haga falta sin romper nada si alguna columna ya existe.

-- Tipos enum que usan las columnas objetivo/nivel (por si tampoco existieran)
DO $$ BEGIN
  CREATE TYPE objetivo_tipo AS ENUM ('perder_peso', 'ganar_musculo', 'mantener', 'resistencia', 'flexibilidad');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE nivel_tipo AS ENUM ('principiante', 'intermedio', 'avanzado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- TABLA: rutinas
ALTER TABLE rutinas
  ADD COLUMN IF NOT EXISTS entrenador_id UUID REFERENCES perfiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS descripcion TEXT,
  ADD COLUMN IF NOT EXISTS objetivo objetivo_tipo,
  ADD COLUMN IF NOT EXISTS nivel nivel_tipo,
  ADD COLUMN IF NOT EXISTS generada_por_ia BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS prompt_usado TEXT,
  ADD COLUMN IF NOT EXISTS activa BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS actualizado_en TIMESTAMPTZ DEFAULT NOW();

-- TABLA: rutina_ejercicios
ALTER TABLE rutina_ejercicios
  ADD COLUMN IF NOT EXISTS dia_semana INTEGER,
  ADD COLUMN IF NOT EXISTS orden INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS series INTEGER,
  ADD COLUMN IF NOT EXISTS repeticiones TEXT,
  ADD COLUMN IF NOT EXISTS peso_sugerido_kg DECIMAL(5,2),
  ADD COLUMN IF NOT EXISTS descanso_segundos INTEGER DEFAULT 60,
  ADD COLUMN IF NOT EXISTS notas TEXT,
  ADD COLUMN IF NOT EXISTS creado_en TIMESTAMPTZ DEFAULT NOW();

-- Restaura el CHECK de dia_semana (1-7) si la columna se acaba de crear sin él
DO $$ BEGIN
  ALTER TABLE rutina_ejercicios
    ADD CONSTRAINT rutina_ejercicios_dia_semana_check CHECK (dia_semana >= 1 AND dia_semana <= 7);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
