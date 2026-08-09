/**
 * API de gestión de suscripción
 * Obtener, cancelar, pausar y reanudar suscripción
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  obtenerSuscripcionActiva,
  cancelarSuscripcionUsuario,
  pausarSuscripcionUsuario,
  reanudarSuscripcionUsuario,
} from '@/lib/pagos';

/**
 * GET - Obtener suscripción activa
 */
export async function GET() {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    const suscripcion = await obtenerSuscripcionActiva(user.id);

    return NextResponse.json({ suscripcion });
  } catch (error) {
    console.error('Error obteniendo suscripción:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Cancelar suscripción
 */
export async function DELETE() {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    const resultado = await cancelarSuscripcionUsuario(user.id);

    if (resultado.exito) {
      return NextResponse.json({ mensaje: 'Suscripción cancelada' });
    } else {
      return NextResponse.json(
        { error: resultado.error },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error cancelando suscripción:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

/**
 * PATCH - Pausar o reanudar suscripción
 */
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { accion } = body;

    if (accion !== 'pausar' && accion !== 'reanudar') {
      return NextResponse.json(
        { error: 'Acción inválida. Usa "pausar" o "reanudar"' },
        { status: 400 }
      );
    }

    let resultado;
    if (accion === 'pausar') {
      resultado = await pausarSuscripcionUsuario(user.id);
    } else {
      resultado = await reanudarSuscripcionUsuario(user.id);
    }

    if (resultado.exito) {
      return NextResponse.json({
        mensaje: accion === 'pausar' ? 'Suscripción pausada' : 'Suscripción reanudada',
      });
    } else {
      return NextResponse.json(
        { error: resultado.error },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error modificando suscripción:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
