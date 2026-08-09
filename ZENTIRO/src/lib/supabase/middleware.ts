/**
 * Cliente de Supabase para el middleware de Next.js
 * Refresca tokens y maneja cookies de sesión
 */

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '@/types/database.types';

export async function updateSession(request: NextRequest) {
  // Crear respuesta inicial que podemos modificar
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Primero setear en el request para que las siguientes operaciones los vean
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          // Crear nueva respuesta con los headers actualizados
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });

          // Setear cookies en la respuesta
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, {
              ...options,
              // Asegurar que las cookies funcionen correctamente
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              path: '/',
            });
          });
        },
      },
    }
  );

  // IMPORTANTE: Esto refresca la sesión si está expirada
  // y setea las cookies actualizadas via setAll
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabaseResponse, user, supabase };
}
