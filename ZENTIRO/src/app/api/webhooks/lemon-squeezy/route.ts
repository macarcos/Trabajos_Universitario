/**
 * Webhook de Lemon Squeezy
 * Recibe eventos de suscripción y los procesa
 */

import { NextRequest, NextResponse } from 'next/server';
import { verificarFirmaWebhook, procesarWebhook } from '@/lib/pagos';

export async function POST(request: NextRequest) {
  try {
    // Obtener el payload raw para verificar firma
    const rawBody = await request.text();

    // Obtener la firma del header
    const signature = request.headers.get('x-signature');

    if (!signature) {
      console.error('Webhook sin firma');
      return NextResponse.json(
        { error: 'Firma no proporcionada' },
        { status: 401 }
      );
    }

    // Verificar firma HMAC
    if (!verificarFirmaWebhook(rawBody, signature)) {
      console.error('Firma de webhook inválida');
      return NextResponse.json(
        { error: 'Firma inválida' },
        { status: 401 }
      );
    }

    // Parsear el payload
    const payload = JSON.parse(rawBody);

    // Procesar el webhook
    const resultado = await procesarWebhook(payload);

    if (resultado.exito) {
      return NextResponse.json({ mensaje: resultado.mensaje });
    } else {
      // Devolver 200 para no reintentar webhooks con errores de negocio
      return NextResponse.json(
        { error: resultado.mensaje },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Error procesando webhook:', error);

    // Devolver 500 para que Lemon Squeezy reintente
    return NextResponse.json(
      { error: 'Error interno' },
      { status: 500 }
    );
  }
}

// Deshabilitar verificación de body para webhooks
export const config = {
  api: {
    bodyParser: false,
  },
};
