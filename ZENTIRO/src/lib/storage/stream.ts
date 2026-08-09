/**
 * Cliente de Cloudflare Stream para videos
 */

const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const CLOUDFLARE_STREAM_TOKEN = process.env.CLOUDFLARE_STREAM_TOKEN;
const STREAM_SUBDOMAIN = process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_SUBDOMAIN;

/**
 * Tipos MIME permitidos para videos
 */
const TIPOS_VIDEO_PERMITIDOS = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

/**
 * Tamaño máximo de video (100MB)
 */
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

interface StreamUploadResponse {
  result: {
    uid: string;
    thumbnail: string;
    playback: {
      hls: string;
      dash: string;
    };
    preview: string;
    created: string;
    modified: string;
    meta: Record<string, unknown>;
    status: {
      state: string;
      pctComplete?: number;
    };
  };
  success: boolean;
  errors: Array<{ code: number; message: string }>;
}

interface DirectUploadResponse {
  result: {
    uploadURL: string;
    uid: string;
  };
  success: boolean;
  errors: Array<{ code: number; message: string }>;
}

/**
 * Genera una URL para subida directa a Cloudflare Stream
 */
export async function generarUrlSubidaStream(
  maxDuracionSegundos: number = 300
): Promise<{ exito: true; uploadUrl: string; videoId: string } | { exito: false; error: string }> {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_STREAM_TOKEN) {
    return {
      exito: false,
      error: 'Cloudflare Stream no configurado',
    };
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/stream/direct_upload`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${CLOUDFLARE_STREAM_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          maxDurationSeconds: maxDuracionSegundos,
          expiry: new Date(Date.now() + 3600 * 1000).toISOString(), // 1 hora
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Error de Stream: ${response.status}`);
    }

    const data: DirectUploadResponse = await response.json();

    if (!data.success) {
      throw new Error(data.errors[0]?.message || 'Error desconocido');
    }

    return {
      exito: true,
      uploadUrl: data.result.uploadURL,
      videoId: data.result.uid,
    };
  } catch (error) {
    console.error('Error generando URL de subida a Stream:', error);
    return {
      exito: false,
      error: 'Error al preparar la subida de video',
    };
  }
}

/**
 * Obtiene la URL de reproducción de un video
 */
export function obtenerUrlVideo(videoId: string): {
  hls: string;
  thumbnail: string;
  preview: string;
} {
  const subdomain = STREAM_SUBDOMAIN || 'customer-xxxxxx.cloudflarestream.com';

  return {
    hls: `https://${subdomain}/${videoId}/manifest/video.m3u8`,
    thumbnail: `https://${subdomain}/${videoId}/thumbnails/thumbnail.jpg`,
    preview: `https://${subdomain}/${videoId}/watch`,
  };
}

/**
 * Verifica el estado de procesamiento de un video
 */
export async function verificarEstadoVideo(
  videoId: string
): Promise<{ estado: 'procesando' | 'listo' | 'error'; porcentaje?: number }> {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_STREAM_TOKEN) {
    return { estado: 'error' };
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/stream/${videoId}`,
      {
        headers: {
          Authorization: `Bearer ${CLOUDFLARE_STREAM_TOKEN}`,
        },
      }
    );

    if (!response.ok) {
      return { estado: 'error' };
    }

    const data: StreamUploadResponse = await response.json();

    if (!data.success) {
      return { estado: 'error' };
    }

    const state = data.result.status.state;

    if (state === 'ready') {
      return { estado: 'listo' };
    }

    if (state === 'error') {
      return { estado: 'error' };
    }

    return {
      estado: 'procesando',
      porcentaje: data.result.status.pctComplete,
    };
  } catch (error) {
    console.error('Error verificando estado de video:', error);
    return { estado: 'error' };
  }
}

/**
 * Elimina un video de Cloudflare Stream
 */
export async function eliminarVideo(videoId: string): Promise<boolean> {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_STREAM_TOKEN) {
    return false;
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/stream/${videoId}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${CLOUDFLARE_STREAM_TOKEN}`,
        },
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Error eliminando video:', error);
    return false;
  }
}

/**
 * Valida un archivo de video antes de subirlo
 */
export function validarVideo(archivo: File): { valido: boolean; error?: string } {
  if (!TIPOS_VIDEO_PERMITIDOS.includes(archivo.type)) {
    return {
      valido: false,
      error: 'Tipo de video no permitido. Usa MP4, WebM o MOV.',
    };
  }

  if (archivo.size > MAX_VIDEO_SIZE) {
    return {
      valido: false,
      error: 'El video es muy grande. Máximo 100MB.',
    };
  }

  return { valido: true };
}
