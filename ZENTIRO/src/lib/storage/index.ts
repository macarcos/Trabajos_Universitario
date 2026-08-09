/**
 * Módulo de almacenamiento - Cloudflare R2 y Stream
 */

// R2 para imágenes, documentos y video corto (cámara / adjunto)
export {
  subirImagenR2,
  generarUrlSubidaR2,
  generarUrlSubidaDocumentoR2,
  generarUrlSubidaVideoR2,
  eliminarImagenR2,
} from './r2';

// Stream para videos (sin usar por ahora — requiere cuenta paga de Cloudflare Stream)
export {
  generarUrlSubidaStream,
  obtenerUrlVideo,
  verificarEstadoVideo,
  eliminarVideo,
  validarVideo,
} from './stream';
