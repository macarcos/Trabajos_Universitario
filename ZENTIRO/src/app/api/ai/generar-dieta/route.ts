/**
 * API Route: Generar dieta con IA
 * POST /api/ai/generar-dieta
 */

import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generarDieta, CREDITOS_POR_ACCION } from '@/lib/ai';
import { z } from 'zod';

const requestSchema = z.object({
  objetivo: z.enum(['perder_peso', 'ganar_musculo', 'mantener', 'resistencia', 'flexibilidad']),
  pesoKg: z.number().positive().max(500),
  // altura en cm: sin .int(), una altura como 165.5 es perfectamente válida y no hay
  // motivo para rechazarla (el perfil del usuario puede tener guardado un decimal)
  alturaKg: z.number().positive().max(300),
  edad: z.number().int().min(10).max(120),
  genero: z.enum(['masculino', 'femenino', 'otro']),
  nivelActividad: z.enum(['sedentario', 'ligero', 'moderado', 'activo', 'muy_activo']),
  restricciones: z.array(z.string().max(100)).max(20).optional(),
  preferencias: z.string().max(500).optional(),
  comidasPorDia: z.number().int().min(2).max(8).optional(),
  idioma: z.enum(['es', 'en']).default('es'),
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
      // Mensaje específico por campo (no solo "Datos inválidos") para poder diagnosticar
      // de una qué mandó mal el cliente, sin tener que ir a mirar los logs del servidor.
      const primerError = validacion.error.errors[0];
      const campo = primerError?.path?.join('.') || 'desconocido';
      console.error('[generar-dieta] Validación fallida. Body recibido:', body, 'Errores:', validacion.error.errors);
      return NextResponse.json(
        {
          error: `Dato inválido en "${campo}": ${primerError?.message ?? 'valor no permitido'}`,
          detalles: validacion.error.errors,
        },
        { status: 400 }
      );
    }

    const resultado = await generarDieta({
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
      dieta: resultado.datos.dieta,
      dietaId: resultado.datos.dietaId,
      creditosUsados: resultado.creditosUsados,
      creditosRestantes: resultado.creditosRestantes,
    });

  } catch (error) {
    console.error('Error en /api/ai/generar-dieta:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    endpoint: '/api/ai/generar-dieta',
    metodo: 'POST',
    creditos: CREDITOS_POR_ACCION.generar_dieta,
    descripcion: 'Genera un plan de alimentación personalizado con IA',
    parametros: {
      objetivo: 'perder_peso | ganar_musculo | mantener | resistencia | flexibilidad',
      pesoKg: 'número positivo',
      alturaKg: 'altura en cm',
      edad: '10-120',
      genero: 'masculino | femenino | otro',
      nivelActividad: 'sedentario | ligero | moderado | activo | muy_activo',
      restricciones: '(opcional) array de restricciones alimentarias',
      preferencias: '(opcional) string con preferencias',
      comidasPorDia: '(opcional) 2-8',
    },
  });
}
