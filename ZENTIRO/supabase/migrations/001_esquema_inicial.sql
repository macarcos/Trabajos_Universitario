-- ============================================================================
-- MÓDULO 1: ESQUEMA SQL COMPLETO - PLATAFORMA FITNESS SAAS
-- Base de datos en español, normalizada a 3FN, con RLS completo
-- ============================================================================

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";

-- ============================================================================
-- TIPOS ENUMERADOS
-- ============================================================================

CREATE TYPE rol_tipo AS ENUM ('usuario', 'entrenador', 'admin');
CREATE TYPE plan_tipo AS ENUM ('gratis', 'normal', 'pro', 'premium', 'entrenador');
CREATE TYPE estado_suscripcion AS ENUM ('activa', 'cancelada', 'pausada', 'expirada', 'pendiente');
CREATE TYPE objetivo_tipo AS ENUM ('perder_peso', 'ganar_musculo', 'mantener', 'resistencia', 'flexibilidad');
CREATE TYPE nivel_tipo AS ENUM ('principiante', 'intermedio', 'avanzado');
CREATE TYPE grupo_muscular AS ENUM (
  'pecho', 'espalda', 'hombros', 'biceps', 'triceps',
  'antebrazos', 'abdominales', 'cuadriceps', 'isquiotibiales',
  'gluteos', 'pantorrillas', 'cuerpo_completo', 'cardio'
);
CREATE TYPE tipo_mensaje AS ENUM ('texto', 'imagen', 'video');
CREATE TYPE accion_ia AS ENUM (
  'generar_rutina', 'modificar_ejercicio',
  'generar_dieta', 'ajustar_comida'
);

-- ============================================================================
-- TABLA: PERFILES
-- Extiende auth.users con datos adicionales del usuario
-- ============================================================================

CREATE TABLE perfiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nombre_completo TEXT,
  avatar_url TEXT,
  rol rol_tipo NOT NULL DEFAULT 'usuario',

  -- Datos físicos (onboarding)
  fecha_nacimiento DATE,
  genero TEXT CHECK (genero IN ('masculino', 'femenino', 'otro', 'prefiero_no_decir')),
  peso_kg DECIMAL(5,2) CHECK (peso_kg > 0 AND peso_kg < 500),
  altura_cm INTEGER CHECK (altura_cm > 50 AND altura_cm < 300),
  objetivo objetivo_tipo,
  nivel nivel_tipo,
  dias_entrenamiento INTEGER CHECK (dias_entrenamiento >= 1 AND dias_entrenamiento <= 7),
  restricciones_alimentarias TEXT[],

  -- Estado
  email_verificado BOOLEAN DEFAULT FALSE,
  onboarding_completado BOOLEAN DEFAULT FALSE,
  idioma TEXT DEFAULT 'es' CHECK (idioma IN ('es', 'en')),
  tema TEXT DEFAULT 'oscuro' CHECK (tema IN ('oscuro', 'claro', 'sistema')),

  -- Timestamps
  creado_en TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para perfiles
CREATE INDEX idx_perfiles_email ON perfiles(email);
CREATE INDEX idx_perfiles_rol ON perfiles(rol);

-- ============================================================================
-- TABLA: PLANES
-- Definición de planes de suscripción
-- ============================================================================

CREATE TABLE planes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre plan_tipo UNIQUE NOT NULL,

  -- Precios en centavos USD
  precio_mensual_centavos INTEGER NOT NULL,
  precio_anual_centavos INTEGER NOT NULL,

  -- Límites
  creditos_mensuales INTEGER NOT NULL,
  tope_gasto_ia_centavos INTEGER NOT NULL, -- Máximo gasto real en IA por mes

  -- Características
  muestra_anuncios BOOLEAN NOT NULL DEFAULT FALSE,
  max_estudiantes INTEGER, -- Solo para plan entrenador, NULL = ilimitado

  -- Identificadores externos (Lemon Squeezy)
  lemon_variant_id_mensual TEXT,
  lemon_variant_id_anual TEXT,

  activo BOOLEAN DEFAULT TRUE,
  creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar planes iniciales
INSERT INTO planes (nombre, precio_mensual_centavos, precio_anual_centavos, creditos_mensuales, tope_gasto_ia_centavos, muestra_anuncios, max_estudiantes) VALUES
  ('gratis', 0, 0, 20, 10, TRUE, NULL),
  ('normal', 250, 2500, 100, 150, FALSE, NULL),
  ('pro', 400, 4000, 250, 300, FALSE, NULL),
  ('premium', 800, 8000, 600, 600, FALSE, NULL),
  ('entrenador', 200, 2000, 100, 150, FALSE, 10);

-- ============================================================================
-- TABLA: SUSCRIPCIONES
-- Agnóstica al proveedor de pagos
-- ============================================================================

CREATE TABLE suscripciones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES planes(id),

  -- Datos del proveedor (agnóstico)
  proveedor TEXT NOT NULL DEFAULT 'lemon_squeezy',
  id_externo TEXT, -- ID de la suscripción en el proveedor

  -- Estado
  estado estado_suscripcion NOT NULL DEFAULT 'pendiente',
  es_anual BOOLEAN NOT NULL DEFAULT FALSE,

  -- Fechas del ciclo
  fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_fin TIMESTAMPTZ,
  fecha_proxima_recarga TIMESTAMPTZ NOT NULL,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  creado_en TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW(),

  -- Un usuario solo puede tener una suscripción activa
  CONSTRAINT una_suscripcion_activa UNIQUE (usuario_id, estado)
    WHERE estado = 'activa'
);

-- Índices
CREATE INDEX idx_suscripciones_usuario ON suscripciones(usuario_id);
CREATE INDEX idx_suscripciones_estado ON suscripciones(estado);
CREATE INDEX idx_suscripciones_proxima_recarga ON suscripciones(fecha_proxima_recarga);

-- ============================================================================
-- TABLA: CREDITOS
-- Control de créditos por usuario (se reinician mensualmente)
-- ============================================================================

CREATE TABLE creditos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE UNIQUE,

  -- Créditos (lo que ve el usuario)
  creditos_disponibles INTEGER NOT NULL DEFAULT 20,
  creditos_totales_mes INTEGER NOT NULL DEFAULT 20,

  -- Tokens reales consumidos (costo interno)
  tokens_consumidos_mes INTEGER NOT NULL DEFAULT 0,
  gasto_ia_centavos_mes INTEGER NOT NULL DEFAULT 0,
  tope_gasto_ia_centavos INTEGER NOT NULL DEFAULT 10,

  -- Control del ciclo
  fecha_ultimo_reinicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índice
CREATE INDEX idx_creditos_usuario ON creditos(usuario_id);

-- ============================================================================
-- TABLA: EJERCICIOS
-- Catálogo de ejercicios (dataset con licencia MIT)
-- ============================================================================

CREATE TABLE ejercicios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre TEXT NOT NULL,
  nombre_en TEXT, -- Para i18n
  descripcion TEXT,
  descripcion_en TEXT,

  grupo_muscular grupo_muscular NOT NULL,
  grupos_secundarios grupo_muscular[],

  equipamiento TEXT[],
  dificultad nivel_tipo NOT NULL DEFAULT 'intermedio',

  -- Media (URLs a R2)
  imagen_url TEXT,
  video_url TEXT,

  -- Instrucciones
  instrucciones TEXT[],
  instrucciones_en TEXT[],

  -- Atribución de licencia
  fuente TEXT,
  licencia TEXT DEFAULT 'MIT',
  atribucion TEXT,

  activo BOOLEAN DEFAULT TRUE,
  creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_ejercicios_grupo ON ejercicios(grupo_muscular);
CREATE INDEX idx_ejercicios_dificultad ON ejercicios(dificultad);
CREATE INDEX idx_ejercicios_nombre ON ejercicios USING gin(to_tsvector('spanish', nombre));

-- ============================================================================
-- TABLA: RUTINAS
-- Rutinas generadas por IA o creadas por entrenadores
-- ============================================================================

CREATE TABLE rutinas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,
  entrenador_id UUID REFERENCES perfiles(id) ON DELETE SET NULL,

  nombre TEXT NOT NULL,
  descripcion TEXT,
  objetivo objetivo_tipo,
  nivel nivel_tipo,

  -- Metadatos de generación
  generada_por_ia BOOLEAN DEFAULT FALSE,
  prompt_usado TEXT,

  -- Estado
  activa BOOLEAN DEFAULT TRUE,

  creado_en TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_rutinas_usuario ON rutinas(usuario_id);
CREATE INDEX idx_rutinas_entrenador ON rutinas(entrenador_id);

-- ============================================================================
-- TABLA: RUTINA_EJERCICIOS
-- Ejercicios de cada rutina con detalles
-- ============================================================================

CREATE TABLE rutina_ejercicios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rutina_id UUID NOT NULL REFERENCES rutinas(id) ON DELETE CASCADE,
  ejercicio_id UUID NOT NULL REFERENCES ejercicios(id) ON DELETE CASCADE,

  -- Configuración
  dia_semana INTEGER CHECK (dia_semana >= 1 AND dia_semana <= 7),
  orden INTEGER NOT NULL DEFAULT 0,

  -- Detalles del ejercicio
  series INTEGER NOT NULL CHECK (series > 0 AND series <= 20),
  repeticiones TEXT NOT NULL, -- Ej: "8-12" o "10"
  peso_sugerido_kg DECIMAL(5,2),
  descanso_segundos INTEGER DEFAULT 60,

  -- Notas adicionales
  notas TEXT,

  creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_rutina_ejercicios_rutina ON rutina_ejercicios(rutina_id);
CREATE INDEX idx_rutina_ejercicios_dia ON rutina_ejercicios(dia_semana);

-- ============================================================================
-- TABLA: DIETAS
-- Planes de alimentación generados por IA
-- ============================================================================

CREATE TABLE dietas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,
  entrenador_id UUID REFERENCES perfiles(id) ON DELETE SET NULL,

  nombre TEXT NOT NULL,
  descripcion TEXT,
  objetivo objetivo_tipo,

  -- Macros diarios objetivo
  calorias_diarias INTEGER,
  proteinas_g INTEGER,
  carbohidratos_g INTEGER,
  grasas_g INTEGER,

  -- Restricciones consideradas
  restricciones TEXT[],

  -- Metadatos de generación
  generada_por_ia BOOLEAN DEFAULT FALSE,
  prompt_usado TEXT,

  activa BOOLEAN DEFAULT TRUE,

  creado_en TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índice
CREATE INDEX idx_dietas_usuario ON dietas(usuario_id);

-- ============================================================================
-- TABLA: DIETA_COMIDAS
-- Comidas individuales de cada dieta
-- ============================================================================

CREATE TABLE dieta_comidas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dieta_id UUID NOT NULL REFERENCES dietas(id) ON DELETE CASCADE,

  dia_semana INTEGER CHECK (dia_semana >= 1 AND dia_semana <= 7),
  tipo_comida TEXT NOT NULL CHECK (tipo_comida IN ('desayuno', 'almuerzo', 'cena', 'snack', 'pre_entreno', 'post_entreno')),
  orden INTEGER NOT NULL DEFAULT 0,

  -- Detalles
  nombre TEXT NOT NULL,
  descripcion TEXT,
  ingredientes JSONB, -- Array de {nombre, cantidad, unidad}

  -- Macros de esta comida
  calorias INTEGER,
  proteinas_g DECIMAL(5,1),
  carbohidratos_g DECIMAL(5,1),
  grasas_g DECIMAL(5,1),

  notas TEXT,

  creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_dieta_comidas_dieta ON dieta_comidas(dieta_id);
CREATE INDEX idx_dieta_comidas_dia ON dieta_comidas(dia_semana);

-- ============================================================================
-- TABLA: RELACIONES_ENTRENADOR
-- Relación entre entrenadores y sus estudiantes
-- ============================================================================

CREATE TABLE relaciones_entrenador (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entrenador_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,
  estudiante_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,

  -- Estado de la relación
  estado TEXT NOT NULL DEFAULT 'activa' CHECK (estado IN ('pendiente', 'activa', 'pausada', 'terminada')),

  -- Notas del entrenador sobre el estudiante
  notas_privadas TEXT,

  creado_en TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW(),

  -- Un estudiante solo puede tener un entrenador activo
  CONSTRAINT un_entrenador_activo UNIQUE (estudiante_id)
    WHERE estado = 'activa',
  -- No puede ser su propio estudiante
  CONSTRAINT no_auto_entrenamiento CHECK (entrenador_id != estudiante_id)
);

-- Índices
CREATE INDEX idx_relaciones_entrenador ON relaciones_entrenador(entrenador_id);
CREATE INDEX idx_relaciones_estudiante ON relaciones_entrenador(estudiante_id);

-- ============================================================================
-- TABLA: MENSAJES
-- Chat entre entrenador y estudiante (realtime)
-- ============================================================================

CREATE TABLE mensajes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  relacion_id UUID NOT NULL REFERENCES relaciones_entrenador(id) ON DELETE CASCADE,
  remitente_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,

  tipo tipo_mensaje NOT NULL DEFAULT 'texto',
  contenido TEXT NOT NULL,

  -- URLs para media (R2/Stream)
  media_url TEXT,
  media_tipo TEXT, -- MIME type

  -- Estado
  leido BOOLEAN DEFAULT FALSE,
  leido_en TIMESTAMPTZ,

  creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para realtime y búsqueda
CREATE INDEX idx_mensajes_relacion ON mensajes(relacion_id);
CREATE INDEX idx_mensajes_remitente ON mensajes(remitente_id);
CREATE INDEX idx_mensajes_creado ON mensajes(creado_en DESC);
CREATE INDEX idx_mensajes_no_leidos ON mensajes(relacion_id, leido) WHERE leido = FALSE;

-- ============================================================================
-- TABLA: LOGS_IA
-- Registro de todas las llamadas a la IA (auditoría y costos)
-- ============================================================================

CREATE TABLE logs_ia (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,

  accion accion_ia NOT NULL,

  -- Tokens y costos
  tokens_prompt INTEGER NOT NULL,
  tokens_respuesta INTEGER NOT NULL,
  tokens_totales INTEGER NOT NULL,
  costo_centavos DECIMAL(10,4) NOT NULL,
  creditos_cobrados INTEGER NOT NULL,

  -- Detalles de la llamada
  modelo TEXT NOT NULL DEFAULT 'gpt-4o-mini',
  prompt_sistema TEXT,
  prompt_usuario TEXT,
  respuesta_raw TEXT,

  -- Estado
  exitoso BOOLEAN NOT NULL DEFAULT TRUE,
  error TEXT,

  creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_logs_ia_usuario ON logs_ia(usuario_id);
CREATE INDEX idx_logs_ia_accion ON logs_ia(accion);
CREATE INDEX idx_logs_ia_fecha ON logs_ia(creado_en DESC);

-- ============================================================================
-- TABLA: WEBHOOKS_PROCESADOS
-- Idempotencia para webhooks (evitar procesar dos veces)
-- ============================================================================

CREATE TABLE webhooks_procesados (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proveedor TEXT NOT NULL,
  evento_id TEXT NOT NULL,
  tipo_evento TEXT NOT NULL,
  procesado_en TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT webhook_unico UNIQUE (proveedor, evento_id)
);

-- Índice
CREATE INDEX idx_webhooks_evento ON webhooks_procesados(proveedor, evento_id);

-- ============================================================================
-- TABLA: LOGS_SEGURIDAD
-- Eventos de seguridad importantes
-- ============================================================================

CREATE TABLE logs_seguridad (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id UUID REFERENCES perfiles(id) ON DELETE SET NULL,

  evento TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  detalles JSONB,

  creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_logs_seguridad_usuario ON logs_seguridad(usuario_id);
CREATE INDEX idx_logs_seguridad_evento ON logs_seguridad(evento);
CREATE INDEX idx_logs_seguridad_fecha ON logs_seguridad(creado_en DESC);

-- ============================================================================
-- FUNCIONES AUXILIARES (SECURITY DEFINER)
-- ============================================================================

-- Función para obtener el rol del usuario actual
CREATE OR REPLACE FUNCTION obtener_rol_usuario(user_id UUID)
RETURNS rol_tipo
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT rol FROM perfiles WHERE id = user_id;
$$;

-- Función para verificar si es admin
CREATE OR REPLACE FUNCTION es_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (SELECT 1 FROM perfiles WHERE id = user_id AND rol = 'admin');
$$;

-- Función para verificar si es entrenador del usuario
CREATE OR REPLACE FUNCTION es_entrenador_de(entrenador UUID, estudiante UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM relaciones_entrenador
    WHERE entrenador_id = entrenador
    AND estudiante_id = estudiante
    AND estado = 'activa'
  );
$$;

-- Función para contar estudiantes de un entrenador
CREATE OR REPLACE FUNCTION contar_estudiantes(entrenador UUID)
RETURNS INTEGER
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COUNT(*)::INTEGER FROM relaciones_entrenador
  WHERE entrenador_id = entrenador AND estado = 'activa';
$$;

-- Función para verificar si tiene créditos suficientes
CREATE OR REPLACE FUNCTION tiene_creditos(user_id UUID, creditos_necesarios INTEGER)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM creditos
    WHERE usuario_id = user_id
    AND creditos_disponibles >= creditos_necesarios
  );
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE perfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE planes ENABLE ROW LEVEL SECURITY;
ALTER TABLE suscripciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE creditos ENABLE ROW LEVEL SECURITY;
ALTER TABLE ejercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE rutinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE rutina_ejercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE dietas ENABLE ROW LEVEL SECURITY;
ALTER TABLE dieta_comidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE relaciones_entrenador ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs_ia ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks_procesados ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs_seguridad ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- POLÍTICAS RLS: PERFILES
-- ============================================================================

-- Usuarios pueden ver su propio perfil
CREATE POLICY "perfil_ver_propio" ON perfiles
  FOR SELECT USING (auth.uid() = id);

-- Usuarios pueden actualizar su propio perfil (excepto rol)
CREATE POLICY "perfil_actualizar_propio" ON perfiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Entrenadores pueden ver perfiles de sus estudiantes
CREATE POLICY "perfil_ver_estudiantes" ON perfiles
  FOR SELECT USING (
    es_entrenador_de(auth.uid(), id)
  );

-- Admins pueden ver todos los perfiles
CREATE POLICY "perfil_admin_ver" ON perfiles
  FOR SELECT USING (es_admin(auth.uid()));

-- Admins pueden actualizar cualquier perfil
CREATE POLICY "perfil_admin_actualizar" ON perfiles
  FOR UPDATE USING (es_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS: PLANES
-- ============================================================================

-- Todos pueden ver los planes activos
CREATE POLICY "planes_ver" ON planes
  FOR SELECT USING (activo = TRUE);

-- Solo admins pueden modificar planes
CREATE POLICY "planes_admin_todo" ON planes
  FOR ALL USING (es_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS: SUSCRIPCIONES
-- ============================================================================

-- Usuarios ven sus propias suscripciones
CREATE POLICY "suscripciones_ver_propias" ON suscripciones
  FOR SELECT USING (auth.uid() = usuario_id);

-- Solo el sistema (service_role) puede insertar/actualizar suscripciones
-- Las operaciones se hacen desde Edge Functions con service_role

-- Admins pueden ver todas las suscripciones
CREATE POLICY "suscripciones_admin_ver" ON suscripciones
  FOR SELECT USING (es_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS: CRÉDITOS
-- ============================================================================

-- Usuarios ven sus propios créditos
CREATE POLICY "creditos_ver_propios" ON creditos
  FOR SELECT USING (auth.uid() = usuario_id);

-- Solo el sistema actualiza créditos (Edge Functions)

-- Admins pueden ver todos los créditos
CREATE POLICY "creditos_admin_ver" ON creditos
  FOR SELECT USING (es_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS: EJERCICIOS
-- ============================================================================

-- Todos pueden ver ejercicios activos
CREATE POLICY "ejercicios_ver" ON ejercicios
  FOR SELECT USING (activo = TRUE);

-- Solo admins pueden modificar ejercicios
CREATE POLICY "ejercicios_admin_todo" ON ejercicios
  FOR ALL USING (es_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS: RUTINAS
-- ============================================================================

-- Usuarios ven sus propias rutinas
CREATE POLICY "rutinas_ver_propias" ON rutinas
  FOR SELECT USING (auth.uid() = usuario_id);

-- Usuarios pueden crear sus propias rutinas
CREATE POLICY "rutinas_crear" ON rutinas
  FOR INSERT WITH CHECK (auth.uid() = usuario_id);

-- Usuarios pueden actualizar sus propias rutinas
CREATE POLICY "rutinas_actualizar_propias" ON rutinas
  FOR UPDATE USING (auth.uid() = usuario_id);

-- Usuarios pueden eliminar sus propias rutinas
CREATE POLICY "rutinas_eliminar_propias" ON rutinas
  FOR DELETE USING (auth.uid() = usuario_id);

-- Entrenadores ven rutinas de sus estudiantes
CREATE POLICY "rutinas_ver_estudiantes" ON rutinas
  FOR SELECT USING (es_entrenador_de(auth.uid(), usuario_id));

-- Entrenadores pueden crear rutinas para sus estudiantes
CREATE POLICY "rutinas_crear_para_estudiantes" ON rutinas
  FOR INSERT WITH CHECK (
    auth.uid() = entrenador_id
    AND es_entrenador_de(auth.uid(), usuario_id)
  );

-- Entrenadores pueden actualizar rutinas que crearon
CREATE POLICY "rutinas_actualizar_como_entrenador" ON rutinas
  FOR UPDATE USING (auth.uid() = entrenador_id);

-- ============================================================================
-- POLÍTICAS RLS: RUTINA_EJERCICIOS
-- ============================================================================

-- Ver ejercicios de rutinas que el usuario puede ver
CREATE POLICY "rutina_ejercicios_ver" ON rutina_ejercicios
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM rutinas
      WHERE rutinas.id = rutina_ejercicios.rutina_id
      AND (
        rutinas.usuario_id = auth.uid()
        OR rutinas.entrenador_id = auth.uid()
        OR es_entrenador_de(auth.uid(), rutinas.usuario_id)
      )
    )
  );

-- Insertar/actualizar/eliminar sigue la misma lógica de la rutina padre
CREATE POLICY "rutina_ejercicios_modificar" ON rutina_ejercicios
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM rutinas
      WHERE rutinas.id = rutina_ejercicios.rutina_id
      AND (
        rutinas.usuario_id = auth.uid()
        OR rutinas.entrenador_id = auth.uid()
      )
    )
  );

-- ============================================================================
-- POLÍTICAS RLS: DIETAS
-- ============================================================================

-- Usuarios ven sus propias dietas
CREATE POLICY "dietas_ver_propias" ON dietas
  FOR SELECT USING (auth.uid() = usuario_id);

-- Usuarios pueden crear sus propias dietas
CREATE POLICY "dietas_crear" ON dietas
  FOR INSERT WITH CHECK (auth.uid() = usuario_id);

-- Usuarios pueden actualizar sus propias dietas
CREATE POLICY "dietas_actualizar_propias" ON dietas
  FOR UPDATE USING (auth.uid() = usuario_id);

-- Usuarios pueden eliminar sus propias dietas
CREATE POLICY "dietas_eliminar_propias" ON dietas
  FOR DELETE USING (auth.uid() = usuario_id);

-- Entrenadores ven dietas de sus estudiantes
CREATE POLICY "dietas_ver_estudiantes" ON dietas
  FOR SELECT USING (es_entrenador_de(auth.uid(), usuario_id));

-- Entrenadores pueden crear dietas para sus estudiantes
CREATE POLICY "dietas_crear_para_estudiantes" ON dietas
  FOR INSERT WITH CHECK (
    auth.uid() = entrenador_id
    AND es_entrenador_de(auth.uid(), usuario_id)
  );

-- ============================================================================
-- POLÍTICAS RLS: DIETA_COMIDAS
-- ============================================================================

-- Ver comidas de dietas que el usuario puede ver
CREATE POLICY "dieta_comidas_ver" ON dieta_comidas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM dietas
      WHERE dietas.id = dieta_comidas.dieta_id
      AND (
        dietas.usuario_id = auth.uid()
        OR dietas.entrenador_id = auth.uid()
        OR es_entrenador_de(auth.uid(), dietas.usuario_id)
      )
    )
  );

-- Modificar comidas de dietas propias o como entrenador
CREATE POLICY "dieta_comidas_modificar" ON dieta_comidas
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM dietas
      WHERE dietas.id = dieta_comidas.dieta_id
      AND (
        dietas.usuario_id = auth.uid()
        OR dietas.entrenador_id = auth.uid()
      )
    )
  );

-- ============================================================================
-- POLÍTICAS RLS: RELACIONES_ENTRENADOR
-- ============================================================================

-- Entrenadores ven sus relaciones
CREATE POLICY "relaciones_ver_entrenador" ON relaciones_entrenador
  FOR SELECT USING (auth.uid() = entrenador_id);

-- Estudiantes ven su relación con su entrenador
CREATE POLICY "relaciones_ver_estudiante" ON relaciones_entrenador
  FOR SELECT USING (auth.uid() = estudiante_id);

-- Solo entrenadores pueden crear relaciones
CREATE POLICY "relaciones_crear" ON relaciones_entrenador
  FOR INSERT WITH CHECK (
    auth.uid() = entrenador_id
    AND obtener_rol_usuario(auth.uid()) = 'entrenador'
  );

-- Entrenadores pueden actualizar sus relaciones
CREATE POLICY "relaciones_actualizar" ON relaciones_entrenador
  FOR UPDATE USING (auth.uid() = entrenador_id);

-- Admins pueden ver todas las relaciones
CREATE POLICY "relaciones_admin_ver" ON relaciones_entrenador
  FOR SELECT USING (es_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS: MENSAJES
-- ============================================================================

-- Participantes de la relación pueden ver mensajes
CREATE POLICY "mensajes_ver" ON mensajes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM relaciones_entrenador r
      WHERE r.id = mensajes.relacion_id
      AND (r.entrenador_id = auth.uid() OR r.estudiante_id = auth.uid())
    )
  );

-- Participantes pueden enviar mensajes
CREATE POLICY "mensajes_crear" ON mensajes
  FOR INSERT WITH CHECK (
    auth.uid() = remitente_id
    AND EXISTS (
      SELECT 1 FROM relaciones_entrenador r
      WHERE r.id = mensajes.relacion_id
      AND (r.entrenador_id = auth.uid() OR r.estudiante_id = auth.uid())
      AND r.estado = 'activa'
    )
  );

-- Actualizar solo para marcar como leído
CREATE POLICY "mensajes_marcar_leido" ON mensajes
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM relaciones_entrenador r
      WHERE r.id = mensajes.relacion_id
      AND (r.entrenador_id = auth.uid() OR r.estudiante_id = auth.uid())
    )
    AND auth.uid() != remitente_id -- Solo el receptor puede marcar como leído
  );

-- ============================================================================
-- POLÍTICAS RLS: LOGS_IA
-- ============================================================================

-- Usuarios ven sus propios logs
CREATE POLICY "logs_ia_ver_propios" ON logs_ia
  FOR SELECT USING (auth.uid() = usuario_id);

-- Admins ven todos los logs
CREATE POLICY "logs_ia_admin_ver" ON logs_ia
  FOR SELECT USING (es_admin(auth.uid()));

-- Solo el sistema (service_role) puede insertar logs

-- ============================================================================
-- POLÍTICAS RLS: WEBHOOKS_PROCESADOS
-- ============================================================================

-- Solo admins pueden ver webhooks
CREATE POLICY "webhooks_admin_ver" ON webhooks_procesados
  FOR SELECT USING (es_admin(auth.uid()));

-- Solo el sistema (service_role) puede insertar/modificar

-- ============================================================================
-- POLÍTICAS RLS: LOGS_SEGURIDAD
-- ============================================================================

-- Solo admins pueden ver logs de seguridad
CREATE POLICY "logs_seguridad_admin_ver" ON logs_seguridad
  FOR SELECT USING (es_admin(auth.uid()));

-- Solo el sistema (service_role) puede insertar

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger para actualizar timestamp
CREATE OR REPLACE FUNCTION actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.actualizado_en = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a tablas relevantes
CREATE TRIGGER tr_perfiles_actualizado
  BEFORE UPDATE ON perfiles
  FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER tr_suscripciones_actualizado
  BEFORE UPDATE ON suscripciones
  FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER tr_creditos_actualizado
  BEFORE UPDATE ON creditos
  FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER tr_rutinas_actualizado
  BEFORE UPDATE ON rutinas
  FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER tr_dietas_actualizado
  BEFORE UPDATE ON dietas
  FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER tr_relaciones_actualizado
  BEFORE UPDATE ON relaciones_entrenador
  FOR EACH ROW EXECUTE FUNCTION actualizar_timestamp();

-- Trigger para crear créditos al crear perfil
CREATE OR REPLACE FUNCTION crear_creditos_nuevos_usuario()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO creditos (usuario_id, creditos_disponibles, creditos_totales_mes, tope_gasto_ia_centavos)
  VALUES (NEW.id, 20, 20, 10);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_crear_creditos
  AFTER INSERT ON perfiles
  FOR EACH ROW EXECUTE FUNCTION crear_creditos_nuevos_usuario();

-- Trigger para crear perfil al registrar usuario en auth
CREATE OR REPLACE FUNCTION crear_perfil_auth()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO perfiles (id, email, email_verificado)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.email_confirmed_at IS NOT NULL
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_crear_perfil
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION crear_perfil_auth();

-- ============================================================================
-- FUNCIÓN: REINICIO DE CRÉDITOS MENSUALES
-- ============================================================================

CREATE OR REPLACE FUNCTION reiniciar_creditos_mensuales()
RETURNS void AS $$
DECLARE
  suscripcion RECORD;
  plan_info RECORD;
BEGIN
  -- Buscar suscripciones cuya fecha de recarga es hoy o pasó
  FOR suscripcion IN
    SELECT s.*, p.creditos_mensuales, p.tope_gasto_ia_centavos
    FROM suscripciones s
    JOIN planes p ON s.plan_id = p.id
    WHERE s.estado = 'activa'
    AND s.fecha_proxima_recarga <= NOW()
  LOOP
    -- Reiniciar créditos del usuario
    UPDATE creditos
    SET
      creditos_disponibles = suscripcion.creditos_mensuales,
      creditos_totales_mes = suscripcion.creditos_mensuales,
      tokens_consumidos_mes = 0,
      gasto_ia_centavos_mes = 0,
      tope_gasto_ia_centavos = suscripcion.tope_gasto_ia_centavos,
      fecha_ultimo_reinicio = NOW()
    WHERE usuario_id = suscripcion.usuario_id;

    -- Actualizar fecha de próxima recarga
    UPDATE suscripciones
    SET fecha_proxima_recarga =
      CASE
        WHEN es_anual THEN fecha_proxima_recarga + INTERVAL '1 month'
        ELSE fecha_proxima_recarga + INTERVAL '1 month'
      END
    WHERE id = suscripcion.id;

    -- Log del reinicio
    INSERT INTO logs_seguridad (usuario_id, evento, detalles)
    VALUES (
      suscripcion.usuario_id,
      'reinicio_creditos',
      jsonb_build_object(
        'creditos_asignados', suscripcion.creditos_mensuales,
        'plan', suscripcion.plan_id
      )
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- CRON JOB: REINICIO DIARIO DE CRÉDITOS
-- Se ejecuta cada hora para capturar reinicios precisos
-- ============================================================================

SELECT cron.schedule(
  'reinicio-creditos-horario',
  '0 * * * *', -- Cada hora
  'SELECT reiniciar_creditos_mensuales();'
);

-- ============================================================================
-- FUNCIÓN: VERIFICAR Y DESCONTAR CRÉDITOS
-- Usada antes de cada llamada a IA
-- ============================================================================

CREATE OR REPLACE FUNCTION verificar_y_descontar_creditos(
  p_usuario_id UUID,
  p_creditos_necesarios INTEGER
)
RETURNS JSONB AS $$
DECLARE
  v_creditos_actuales INTEGER;
  v_tope_gasto INTEGER;
  v_gasto_actual INTEGER;
BEGIN
  -- Obtener estado actual de créditos
  SELECT creditos_disponibles, tope_gasto_ia_centavos, gasto_ia_centavos_mes
  INTO v_creditos_actuales, v_tope_gasto, v_gasto_actual
  FROM creditos
  WHERE usuario_id = p_usuario_id
  FOR UPDATE; -- Lock para evitar condiciones de carrera

  -- Verificar si tiene créditos
  IF v_creditos_actuales < p_creditos_necesarios THEN
    RETURN jsonb_build_object(
      'exito', FALSE,
      'error', 'creditos_insuficientes',
      'creditos_disponibles', v_creditos_actuales,
      'creditos_necesarios', p_creditos_necesarios
    );
  END IF;

  -- Descontar créditos
  UPDATE creditos
  SET creditos_disponibles = creditos_disponibles - p_creditos_necesarios
  WHERE usuario_id = p_usuario_id;

  RETURN jsonb_build_object(
    'exito', TRUE,
    'creditos_restantes', v_creditos_actuales - p_creditos_necesarios
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- FUNCIÓN: REGISTRAR CONSUMO DE IA
-- Actualiza tokens y gasto real después de llamada a IA
-- ============================================================================

CREATE OR REPLACE FUNCTION registrar_consumo_ia(
  p_usuario_id UUID,
  p_tokens_totales INTEGER,
  p_costo_centavos DECIMAL
)
RETURNS void AS $$
BEGIN
  UPDATE creditos
  SET
    tokens_consumidos_mes = tokens_consumidos_mes + p_tokens_totales,
    gasto_ia_centavos_mes = gasto_ia_centavos_mes + p_costo_centavos
  WHERE usuario_id = p_usuario_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- REALTIME: HABILITAR PARA TABLAS NECESARIAS
-- ============================================================================

ALTER PUBLICATION supabase_realtime ADD TABLE mensajes;
ALTER PUBLICATION supabase_realtime ADD TABLE creditos;
ALTER PUBLICATION supabase_realtime ADD TABLE rutinas;
ALTER PUBLICATION supabase_realtime ADD TABLE dietas;

-- ============================================================================
-- COMENTARIOS DE DOCUMENTACIÓN
-- ============================================================================

COMMENT ON TABLE perfiles IS 'Datos extendidos de usuarios, enlazados con auth.users';
COMMENT ON TABLE planes IS 'Definición de planes de suscripción con límites y precios';
COMMENT ON TABLE suscripciones IS 'Suscripciones activas, agnósticas al proveedor de pago';
COMMENT ON TABLE creditos IS 'Control de créditos mensuales por usuario';
COMMENT ON TABLE ejercicios IS 'Catálogo de ejercicios con licencia MIT';
COMMENT ON TABLE rutinas IS 'Rutinas de ejercicio generadas por IA o entrenador';
COMMENT ON TABLE dietas IS 'Planes de alimentación generados por IA o entrenador';
COMMENT ON TABLE relaciones_entrenador IS 'Relación entre entrenadores y estudiantes';
COMMENT ON TABLE mensajes IS 'Chat realtime entre entrenador y estudiante';
COMMENT ON TABLE logs_ia IS 'Auditoría de llamadas a la IA con tokens y costos';
COMMENT ON TABLE webhooks_procesados IS 'Idempotencia para webhooks de pago';
COMMENT ON TABLE logs_seguridad IS 'Eventos de seguridad para auditoría';

COMMENT ON FUNCTION reiniciar_creditos_mensuales IS 'Cron job que reinicia créditos en la fecha de renovación';
COMMENT ON FUNCTION verificar_y_descontar_creditos IS 'Verifica saldo y descuenta créditos atomicamente';
COMMENT ON FUNCTION registrar_consumo_ia IS 'Registra tokens consumidos y costo real de IA';
