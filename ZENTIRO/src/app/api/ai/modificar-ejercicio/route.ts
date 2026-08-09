/**
 * API Route: Modificar ejercicio con IA
 * POST /api/ai/modificar-ejercicio
 */

import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { modificarEjercicio, CREDITOS_POR_ACCION } from '@/lib/ai';
import { z } from 'zod';

const requestSchema = z.object({
  ejercicioActual: z.string().min(1).max(200),
  grupoMuscular: z.enum([
    'pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'antebrazos',
    'abdominales', 'cuadriceps', 'isquiotibiales', 'gluteos', 'pantorrillas',
    'cuerpo_completo', 'cardio',
  ]),
  nivel: z.enum(['principiante', 'intermedio', 'avanzado']),
  razon: z.string().max(500).optional(),
  equipamientoDisponible: z.array(z.string().max(100)).max(20).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const body = await request.json();
    const validacion = requestSchema.safeParse(body);

    if (!validacion.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', detalles: validacion.error.errors },
        { status: 400 }
      );
    }

    const resultado = await modificarEjercicio({
      usuarioId: user.id,
      ...validacion.data,
    });

    if (!resultado.exito) {
      const statusCode = resultado.codigo === 'sin_creditos' ? 402 : 500;
      return NextResponse.json(
        { error: resultado.error, codigo: resultado.codigo },
        { status: statusCode }
      );
    }

    return NextResponse.json({
      ejercicioAlternativo: resultado.datos,
      creditosUsados: resultado.creditosUsados,
      creditosRestantes: resultado.creditosRestantes,
    });

  } catch (error) {
    console.error('Error en /api/ai/modificar-ejercicio:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    endpoint: '/api/ai/modificar-ejercicio',
    metodo: 'POST',
    creditos: CREDITOS_POR_ACCION.modificar_ejercicio,
    descripcion: 'Sugiere un ejercicio alternativo',
    parametros: {
      ejercicioActual: 'nombre del ejercicio a reemplazar',
      grupoMuscular: 'grupo muscular del ejercicio',
      nivel: 'principiante | intermedio | avanzado',
      razon: '(opcional) razón del cambio',
      equipamientoDisponible: '(opcional) equipamiento disponible',
    },
  });
}
