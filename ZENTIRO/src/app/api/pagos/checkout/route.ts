/**
 * API de checkout
 * Crea una URL de checkout para suscribirse a un plan
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { crearCheckout } from '@/lib/pagos';
import type { PlanTipo } from '@/types/database.types';

const esquemaCheckout = z.object({
  plan: z.enum(['normal', 'pro', 'premium', 'entrenador']),
  esAnual: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    // Verificar email confirmado
    if (!user.email_confirmed_at) {
      return NextResponse.json(
        { error: 'Debes verificar tu email antes de suscribirte' },
        { status: 403 }
      );
    }

    // Parsear y validar body
    const body = await request.json();
    const validacion = esquemaCheckout.safeParse(body);

    if (!validacion.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', detalles: validacion.error.flatten() },
        { status: 400 }
      );
    }

    const { plan, esAnual } = validacion.data;

    // Obtener perfil del usuario
    const { data: perfilData } = await supabase
      .from('perfiles')
      .select('nombre')
      .eq('id', user.id)
      .single();

    const perfil = perfilData as { nombre: string | null } | null;

    // Crear checkout
    const resultado = await crearCheckout({
      plan: plan as Exclude<PlanTipo, 'gratis'>,
      esAnual,
      usuarioId: user.id,
      email: user.email!,
      nombre: perfil?.nombre || undefined,
    });

    if (resultado.exito) {
      return NextResponse.json({ url: resultado.url });
    } else {
      return NextResponse.json(
        { error: resultado.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error creando checkout:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
