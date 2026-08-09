/**
 * API Route: Generar rutina con IA
 * POST /api/ai/generar-rutina
 */

import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generarRutina, CREDITOS_POR_ACCION } from '@/lib/ai';
import { z } from 'zod';

// Schema de validación del request
const requestSchema = z.object({
  objetivo: z.enum(['perder_peso', 'ganar_musculo', 'mantener', 'resistencia', 'flexibilidad']),
  nivel: z.enum(['principiante', 'intermedio', 'avanzado']),
  diasPorSemana: z.number().int().min(1).max(7),
  cantidadEjercicios: z.number().int().min(4).max(10).default(6),
  gruposMusculares: z.array(z.enum([
    'pecho', 'espalda', 'hombros', 'biceps', 'triceps', 'antebrazos',
    'abdominales', 'cuadriceps', 'isquiotibiales', 'gluteos', 'pantorrillas',
    'cuerpo_completo', 'cardio',
  ])).optional(),
  restricciones: z.string().max(500).optional(),
  equipamientoDisponible: z.array(z.string().max(100)).max(20).optional(),
  idioma: z.enum(['es', 'en']).default('es'),
});

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    // Parsear y validar body
    const body = await request.json();
    const validacion = requestSchema.safeParse(body);

    if (!validacion.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', detalles: validacion.error.errors },
        { status: 400 }
      );
    }

    // Generar rutina
    const resultado = await generarRutina({
      usuarioId: user.id,
      ...validacion.data,
    });

    if (!resultado.exito) {
      const statusCode = resultado.codigo === 'sin_creditos' ? 402 :
                        resultado.codigo === 'email_no_verificado' ? 403 :
                        500;

      return NextResponse.json(
        { error: resultado.error, codigo: resultado.codigo },
        { status: statusCode }
      );
    }

    return NextResponse.json({
      rutina: resultado.datos.rutina,
      rutinaId: resultado.datos.rutinaId,
      creditosUsados: resultado.creditosUsados,
      creditosRestantes: resultado.creditosRestantes,
    });

  } catch (error) {
    console.error('Error en /api/ai/generar-rutina:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// Información del endpoint
export async function GET() {
  return NextResponse.json({
    endpoint: '/api/ai/generar-rutina',
    metodo: 'POST',
    creditos: CREDITOS_POR_ACCION.generar_rutina,
    descripcion: 'Genera una rutina de ejercicios personalizada con IA',
    parametros: {
      objetivo: 'perder_peso | ganar_musculo | mantener | resistencia | flexibilidad',
      nivel: 'principiante | intermedio | avanzado',
      diasPorSemana: '1-7',
      cantidadEjercicios: '(opcional) 4-10, default 6',
      gruposMusculares: '(opcional) array de grupos musculares',
      restricciones: '(opcional) string con restricciones o lesiones',
      equipamientoDisponible: '(opcional) array de equipamiento disponible',
    },
  });
}
