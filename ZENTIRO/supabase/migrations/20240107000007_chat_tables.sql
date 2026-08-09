-- =============================================
-- Migración: Tablas del Chat
-- =============================================

-- Tabla de conversaciones
CREATE TABLE IF NOT EXISTS conversaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario1_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,
    usuario2_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,
    ultimo_mensaje TEXT,
    ultimo_mensaje_en TIMESTAMPTZ,
    creado_en TIMESTAMPTZ DEFAULT NOW(),

    -- Evitar duplicados (usuario1, usuario2) y (usuario2, usuario1)
    CONSTRAINT conversacion_unica CHECK (usuario1_id < usuario2_id)
);

-- Tabla de mensajes
CREATE TABLE IF NOT EXISTS mensajes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversacion_id UUID NOT NULL REFERENCES conversaciones(id) ON DELETE CASCADE,
    remitente_id UUID NOT NULL REFERENCES perfiles(id) ON DELETE CASCADE,
    contenido TEXT NOT NULL DEFAULT '',
    tipo_contenido VARCHAR(20) DEFAULT 'texto' CHECK (tipo_contenido IN ('texto', 'imagen', 'video')),
    url_media TEXT,
    metadata_media JSONB,
    leido BOOLEAN DEFAULT FALSE,
    creado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para rendimiento
CREATE INDEX IF NOT EXISTS idx_conversaciones_usuario1 ON conversaciones(usuario1_id);
CREATE INDEX IF NOT EXISTS idx_conversaciones_usuario2 ON conversaciones(usuario2_id);
CREATE INDEX IF NOT EXISTS idx_conversaciones_ultimo_mensaje ON conversaciones(ultimo_mensaje_en DESC);

CREATE INDEX IF NOT EXISTS idx_mensajes_conversacion ON mensajes(conversacion_id);
CREATE INDEX IF NOT EXISTS idx_mensajes_remitente ON mensajes(remitente_id);
CREATE INDEX IF NOT EXISTS idx_mensajes_fecha ON mensajes(conversacion_id, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_mensajes_no_leidos ON mensajes(conversacion_id, leido) WHERE leido = FALSE;

-- =============================================
-- RLS para conversaciones
-- =============================================

ALTER TABLE conversaciones ENABLE ROW LEVEL SECURITY;

-- Ver conversaciones propias
CREATE POLICY "ver_conversaciones_propias" ON conversaciones
    FOR SELECT
    USING (auth.uid() = usuario1_id OR auth.uid() = usuario2_id);

-- Crear conversación (el usuario debe ser parte)
CREATE POLICY "crear_conversacion" ON conversaciones
    FOR INSERT
    WITH CHECK (auth.uid() IN (usuario1_id, usuario2_id));

-- Actualizar conversación (solo participantes)
CREATE POLICY "actualizar_conversacion" ON conversaciones
    FOR UPDATE
    USING (auth.uid() IN (usuario1_id, usuario2_id));

-- =============================================
-- RLS para mensajes
-- =============================================

ALTER TABLE mensajes ENABLE ROW LEVEL SECURITY;

-- Ver mensajes de conversaciones propias
CREATE POLICY "ver_mensajes_propios" ON mensajes
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM conversaciones c
            WHERE c.id = conversacion_id
            AND (c.usuario1_id = auth.uid() OR c.usuario2_id = auth.uid())
        )
    );

-- Enviar mensajes en conversaciones propias
CREATE POLICY "enviar_mensajes" ON mensajes
    FOR INSERT
    WITH CHECK (
        remitente_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM conversaciones c
            WHERE c.id = conversacion_id
            AND (c.usuario1_id = auth.uid() OR c.usuario2_id = auth.uid())
        )
    );

-- Actualizar mensajes (solo marcar como leído)
CREATE POLICY "actualizar_mensajes" ON mensajes
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM conversaciones c
            WHERE c.id = conversacion_id
            AND (c.usuario1_id = auth.uid() OR c.usuario2_id = auth.uid())
        )
    );

-- Eliminar mensajes propios
CREATE POLICY "eliminar_mensajes_propios" ON mensajes
    FOR DELETE
    USING (remitente_id = auth.uid());

-- =============================================
-- Función para crear/obtener conversación
-- =============================================

CREATE OR REPLACE FUNCTION obtener_o_crear_conversacion(otro_usuario UUID)
RETURNS UUID AS $$
DECLARE
    conv_id UUID;
    u1 UUID;
    u2 UUID;
BEGIN
    -- Ordenar IDs para cumplir constraint
    IF auth.uid() < otro_usuario THEN
        u1 := auth.uid();
        u2 := otro_usuario;
    ELSE
        u1 := otro_usuario;
        u2 := auth.uid();
    END IF;

    -- Buscar existente
    SELECT id INTO conv_id
    FROM conversaciones
    WHERE usuario1_id = u1 AND usuario2_id = u2;

    -- Si no existe, crear
    IF conv_id IS NULL THEN
        INSERT INTO conversaciones (usuario1_id, usuario2_id)
        VALUES (u1, u2)
        RETURNING id INTO conv_id;
    END IF;

    RETURN conv_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- Trigger para actualizar último mensaje
-- =============================================

CREATE OR REPLACE FUNCTION actualizar_ultimo_mensaje()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE conversaciones
    SET
        ultimo_mensaje = LEFT(NEW.contenido, 100),
        ultimo_mensaje_en = NEW.creado_en
    WHERE id = NEW.conversacion_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_actualizar_ultimo_mensaje
    AFTER INSERT ON mensajes
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_ultimo_mensaje();

-- =============================================
-- Habilitar Realtime
-- =============================================

ALTER PUBLICATION supabase_realtime ADD TABLE mensajes;
ALTER PUBLICATION supabase_realtime ADD TABLE conversaciones;

-- =============================================
-- Comentarios
-- =============================================

COMMENT ON TABLE conversaciones IS 'Conversaciones de chat entre usuarios';
COMMENT ON TABLE mensajes IS 'Mensajes individuales del chat';
COMMENT ON COLUMN mensajes.tipo_contenido IS 'texto, imagen o video';
COMMENT ON COLUMN mensajes.url_media IS 'URL del archivo en R2 (imágenes) o Stream (videos)';
