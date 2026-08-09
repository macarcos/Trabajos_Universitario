-- ============================================================================
-- Soporte de archivos adjuntos en el chat (imagen / video / documento)
-- ============================================================================
-- OJO: la tabla real "mensajes" (confirmada en producción) tiene solo estas
-- columnas: id, id_remitente, id_destinatario, contenido, leido, creado_en.
-- No tiene relación con la tabla "conversaciones" de la migración
-- 20240107000007_chat_tables.sql (esa migración nunca se aplicó tal cual a la
-- base real). Esta migración agrega las columnas de adjuntos sobre la tabla
-- real, sin tocar nada de lo existente.

ALTER TABLE mensajes
  ADD COLUMN IF NOT EXISTS tipo TEXT NOT NULL DEFAULT 'texto'
    CHECK (tipo IN ('texto', 'imagen', 'video', 'documento'));

ALTER TABLE mensajes
  ADD COLUMN IF NOT EXISTS media_url TEXT;

ALTER TABLE mensajes
  ADD COLUMN IF NOT EXISTS media_nombre TEXT;

ALTER TABLE mensajes
  ADD COLUMN IF NOT EXISTS media_tamano_bytes BIGINT;

COMMENT ON COLUMN mensajes.tipo IS 'texto | imagen | video | documento';
COMMENT ON COLUMN mensajes.media_url IS 'URL pública en Cloudflare R2 (imagen/documento) o Stream (video)';
COMMENT ON COLUMN mensajes.media_nombre IS 'Nombre original del archivo (para mostrar en documentos)';
COMMENT ON COLUMN mensajes.media_tamano_bytes IS 'Peso del archivo en bytes, para mostrar el tamaño estimado en el chat';
