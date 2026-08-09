/**
 * Prepara la subida de un archivo adjunto del chat (imagen, documento o video
 * corto) a Cloudflare R2. Devuelve una URL firmada para que el cliente suba
 * el archivo directamente. El video usa R2 directo (no Cloudflare Stream)
 * para no depender de un servicio de video pago — pensado para clips cortos
 * grabados con la cámara (~15-30s), no para video largo.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generarUrlSubidaR2, generarUrlSubidaDocumentoR2, generarUrlSubidaVideoR2 } from '@/lib/storage';

interface BodyUpload {
  tipo: 'imagen' | 'video' | 'documento';
  nombreArchivo: string;
  tipoMime: string;
  tamanoBytes: number;
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  }

  const body = (await request.json()) as BodyUpload;

  if (body.tipo === 'imagen') {
    const resultado = await generarUrlSubidaR2(body.nombreArchivo, body.tipoMime, 'chat/imagenes');
    if (!resultado.exito) {
      return NextResponse.json({ error: resultado.error }, { status: 400 });
    }
    return NextResponse.json({ uploadUrl: resultado.uploadUrl, publicUrl: resultado.publicUrl });
  }

  if (body.tipo === 'documento') {
    const resultado = await generarUrlSubidaDocumentoR2(body.nombreArchivo, body.tipoMime, body.tamanoBytes, 'chat/documentos');
    if (!resultado.exito) {
      return NextResponse.json({ error: resultado.error }, { status: 400 });
    }
    return NextResponse.json({ uploadUrl: resultado.uploadUrl, publicUrl: resultado.publicUrl });
  }

  if (body.tipo === 'video') {
    const resultado = await generarUrlSubidaVideoR2(body.nombreArchivo, body.tipoMime, body.tamanoBytes, 'chat/videos');
    if (!resultado.exito) {
      return NextResponse.json({ error: resultado.error }, { status: 400 });
    }
    return NextResponse.json({ uploadUrl: resultado.uploadUrl, publicUrl: resultado.publicUrl });
  }

  return NextResponse.json({ error: 'Tipo de archivo no soportado' }, { status: 400 });
}
