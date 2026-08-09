/**
 * Cliente de Cloudflare R2 para almacenamiento de imágenes
 */

import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const R2_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'fitness-media';
const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

/**
 * Cliente S3 configurado para R2
 */
function getR2Client(): S3Client {
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error('Credenciales de R2 no configuradas');
  }

  return new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
}

/**
 * Tipos MIME permitidos para imágenes
 */
const TIPOS_IMAGEN_PERMITIDOS = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

/**
 * Tamaño máximo de imagen (5MB)
 */
const MAX_IMAGEN_SIZE = 5 * 1024 * 1024;

/**
 * Sube una imagen a R2
 */
export async function subirImagenR2(
  archivo: File,
  carpeta: string = 'chat'
): Promise<{ exito: true; url: string; key: string } | { exito: false; error: string }> {
  // Validar tipo
  if (!TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
    return {
      exito: false,
      error: 'Tipo de archivo no permitido. Usa JPG, PNG, WebP o GIF.',
    };
  }

  // Validar tamaño
  if (archivo.size > MAX_IMAGEN_SIZE) {
    return {
      exito: false,
      error: 'La imagen es muy grande. Máximo 5MB.',
    };
  }

  try {
    const client = getR2Client();

    // Generar nombre único
    const extension = archivo.name.split('.').pop() || 'jpg';
    const nombreArchivo = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    // Convertir a buffer
    const arrayBuffer = await archivo.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Subir
    await client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: nombreArchivo,
        Body: buffer,
        ContentType: archivo.type,
      })
    );

    // Construir URL pública
    const url = R2_PUBLIC_URL
      ? `${R2_PUBLIC_URL}/${nombreArchivo}`
      : nombreArchivo;

    return {
      exito: true,
      url,
      key: nombreArchivo,
    };
  } catch (error) {
    console.error('Error subiendo imagen a R2:', error);
    return {
      exito: false,
      error: 'Error al subir la imagen',
    };
  }
}

/**
 * Genera una URL firmada para subida directa desde el cliente
 */
export async function generarUrlSubidaR2(
  nombreArchivo: string,
  tipoMime: string,
  carpeta: string = 'chat'
): Promise<{ exito: true; uploadUrl: string; publicUrl: string; key: string } | { exito: false; error: string }> {
  if (!TIPOS_IMAGEN_PERMITIDOS.includes(tipoMime)) {
    return {
      exito: false,
      error: 'Tipo de archivo no permitido',
    };
  }

  try {
    const client = getR2Client();

    const extension = nombreArchivo.split('.').pop() || 'jpg';
    const key = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: tipoMime,
    });

    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });

    const publicUrl = R2_PUBLIC_URL
      ? `${R2_PUBLIC_URL}/${key}`
      : key;

    return {
      exito: true,
      uploadUrl,
      publicUrl,
      key,
    };
  } catch (error) {
    console.error('Error generando URL de subida:', error);
    return {
      exito: false,
      error: 'Error al generar URL de subida',
    };
  }
}

/**
 * Tipos MIME permitidos para documentos
 */
const TIPOS_DOCUMENTO_PERMITIDOS = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
];

/**
 * Tamaño máximo de documento (6MB)
 */
const MAX_DOCUMENTO_SIZE = 6 * 1024 * 1024;

/**
 * Genera una URL firmada para subir un documento (PDF, Word, Excel, txt)
 */
export async function generarUrlSubidaDocumentoR2(
  nombreArchivo: string,
  tipoMime: string,
  tamanoBytes: number,
  carpeta: string = 'chat'
): Promise<{ exito: true; uploadUrl: string; publicUrl: string; key: string } | { exito: false; error: string }> {
  if (!TIPOS_DOCUMENTO_PERMITIDOS.includes(tipoMime)) {
    return {
      exito: false,
      error: 'Tipo de documento no permitido. Usa PDF, Word, Excel o texto plano.',
    };
  }

  if (tamanoBytes > MAX_DOCUMENTO_SIZE) {
    return {
      exito: false,
      error: 'El documento es muy grande. Máximo 6MB.',
    };
  }

  try {
    const client = getR2Client();

    const extension = nombreArchivo.split('.').pop() || 'pdf';
    const key = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: tipoMime,
    });

    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });

    const publicUrl = R2_PUBLIC_URL
      ? `${R2_PUBLIC_URL}/${key}`
      : key;

    return {
      exito: true,
      uploadUrl,
      publicUrl,
      key,
    };
  } catch (error) {
    console.error('Error generando URL de subida de documento:', error);
    return {
      exito: false,
      error: 'Error al generar URL de subida',
    };
  }
}

/**
 * Tipos MIME permitidos para video corto (grabado con cámara o adjuntado)
 */
const TIPOS_VIDEO_PERMITIDOS = [
  'video/webm',
  'video/mp4',
  'video/quicktime',
];

/**
 * Tamaño máximo de video (25MB) — pensado para clips cortos (~15-30s desde
 * la cámara), no para video largo. Se sube directo a R2 (sin Cloudflare
 * Stream) para no depender de un servicio de video pago.
 */
const MAX_VIDEO_SIZE = 25 * 1024 * 1024;

/**
 * Genera una URL firmada para subir un video corto directo a R2
 */
export async function generarUrlSubidaVideoR2(
  nombreArchivo: string,
  tipoMime: string,
  tamanoBytes: number,
  carpeta: string = 'chat'
): Promise<{ exito: true; uploadUrl: string; publicUrl: string; key: string } | { exito: false; error: string }> {
  if (!TIPOS_VIDEO_PERMITIDOS.includes(tipoMime)) {
    return {
      exito: false,
      error: 'Tipo de video no permitido. Usa MP4, WebM o MOV.',
    };
  }

  if (tamanoBytes > MAX_VIDEO_SIZE) {
    return {
      exito: false,
      error: 'El video es muy grande. Máximo 25MB (unos 15-30 segundos).',
    };
  }

  try {
    const client = getR2Client();

    const extension = nombreArchivo.split('.').pop() || 'webm';
    const key = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: tipoMime,
    });

    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });

    const publicUrl = R2_PUBLIC_URL
      ? `${R2_PUBLIC_URL}/${key}`
      : key;

    return {
      exito: true,
      uploadUrl,
      publicUrl,
      key,
    };
  } catch (error) {
    console.error('Error generando URL de subida de video:', error);
    return {
      exito: false,
      error: 'Error al generar URL de subida',
    };
  }
}

/**
 * Elimina una imagen de R2
 */
export async function eliminarImagenR2(key: string): Promise<boolean> {
  try {
    const client = getR2Client();

    await client.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
      })
    );

    return true;
  } catch (error) {
    console.error('Error eliminando imagen de R2:', error);
    return false;
  }
}
