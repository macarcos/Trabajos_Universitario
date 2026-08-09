/**
 * API Route: Ajustar comida con IA
 * POST /api/ai/ajustar-comida
 */

import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ajustarComida, CREDITOS_POR_ACCION } from '@/lib/ai';
import { z } from 'zod';

const ingredienteSchema = z.object({
  nombre: z.string().min(1).max(200),
  cantidad: z.number().positive(),
  unidad: z.string().min(1).max(50),
});

const requestSchema = z.object({
  comidaActual: z.object({
    nombre: z.string().min(1).max(200),
    ingredientes: z.array(ingredienteSchema).min(1).max(30),
    calorias: z.number().int().min(0).max(5000),
  }),
  razon: z.string().min(1).max(500),
  objetivo: z.enum(['perder_peso', 'ganar_musculo', 'mantener', 'resistencia', 'flexibilidad']),
  restricciones: z.array(z.string().max(100)).max(20).optional(),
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

    const resultado = await ajustarComida({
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
      comidaAjustada: resultado.datos,
      creditosUsados: resultado.creditosUsados,
      creditosRestantes: resultado.creditosRestantes,
    });

  } catch (error) {
    console.error('Error en /api/ai/ajustar-comida:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    endpoint: '/api/ai/ajustar-comida',
    metodo: 'POST',
    creditos: CREDITOS_POR_ACCION.ajustar_comida,
    descripcion: 'Ajusta una comida de la dieta',
    parametros: {
      comidaActual: {
        nombre: 'nombre de la comida',
        ingredientes: '[{nombre, cantidad, unidad}]',
        calorias: 'calorías actuales',
      },
      razon: 'razón del ajuste (ej: "más proteína", "menos carbohidratos")',
      objetivo: 'perder_peso | ganar_musculo | mantener | resistencia | flexibilidad',
      restricciones: '(opcional) restricciones alimentarias',
    },
  });
}
