/**
 * Cliente de Supabase para el servidor (Server Components, Route Handlers, Server Actions)
 * Maneja cookies para sesiones con refresh token
 */

import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseJsClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database.types';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, {
                ...options,
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
              });
            });
          } catch {
            // Ignorar errores en Server Components (solo lectura)
          }
        },
      },
    }
  );
}

/**
 * Cliente con service_role para operaciones administrativas
 * NUNCA usar en el cliente - solo en Server Actions y Route Handlers
 *
 * IMPORTANTE: a propósito NO usa createServerClient (@supabase/ssr) ni maneja
 * cookies. createServerClient está diseñado para clientes que representan al
 * usuario logueado — si se le pasa la service_role key pero igual lee la
 * sesión de las cookies, termina autenticando las requests como ESE usuario
 * (su JWT define el rol para RLS, no la apikey), o sea que en la práctica
 * el "cliente de servicio" no bypasseaba RLS: quedaba limitado a lo que el
 * usuario logueado puede ver. Esto causaba bugs silenciosos en cualquier
 * lookup entre usuarios (ej. buscar el perfil de OTRO usuario por código de
 * invitación devolvía vacío en vez del resultado real).
 * Con el cliente plano de @supabase/supabase-js no hay sesión ni cookies de
 * por medio: siempre pega con la service_role key pura, bypass real de RLS.
 */
export async function createServiceClient() {
  return createSupabaseJsClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
