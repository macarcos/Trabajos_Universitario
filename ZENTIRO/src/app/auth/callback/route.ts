/**
 * Callback de autenticación
 * Maneja redirecciones de OAuth y verificación de email
 */

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '@/types/database.types';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get('code');
  const type = searchParams.get('type');
  const next = searchParams.get('next') ?? '/dashboard';
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  // Manejar errores de OAuth
  if (error) {
    console.error('Error de OAuth:', error, errorDescription);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(errorDescription || error)}`
    );
  }

  if (code) {
    const cookieStore = await cookies();

    // Crear cliente que puede setear cookies
    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                cookieStore.set(name, value, {
                  ...options,
                  httpOnly: true,
                  secure: process.env.NODE_ENV === 'production',
                  sameSite: 'lax',
                  path: '/',
                });
              });
            } catch (err) {
              // En Route Handlers esto debería funcionar
              console.error('Error setting cookies:', err);
            }
          },
        },
      }
    );

    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.error('Error al intercambiar código:', exchangeError);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent('Error al iniciar sesión')}`
      );
    }

    // Verificar el tipo de callback
    if (type === 'recovery') {
      return NextResponse.redirect(`${origin}/restablecer-contrasena`);
    }

    // Obtener usuario después del intercambio
    const { data: { user } } = await supabase.auth.getUser();

    // Sincronizar perfiles.email_verificado con la fuente real (user.email_confirmed_at)
    // sin depender del query param "type" — algunos flujos de confirmación no lo
    // mandan de forma confiable, y ese era justo el motivo del loop "verifica tu
    // email" (Supabase ya confirmaba el correo pero esta columna nunca se actualizaba).
    // Ya existe además un trigger de DB que hace esta misma sincronización como
    // segunda capa de defensa (ver migración 012), esto es solo para no depender
    // de esperar a ese trigger antes de decidir el redirect siguiente.
    if (user?.email_confirmed_at) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('perfiles') as any)
        .update({ email_verificado: true })
        .eq('id', user.id)
        .eq('email_verificado', false);
    }

    // Verificar si completó onboarding
    if (user) {
      const { data: perfilData } = await supabase
        .from('perfiles')
        .select('onboarding_completado')
        .eq('id', user.id)
        .single();

      const perfil = perfilData as { onboarding_completado: boolean } | null;

      if (perfil && !perfil.onboarding_completado) {
        return NextResponse.redirect(`${origin}/onboarding`);
      }
    }

    // Redirigir al destino original o dashboard
    return NextResponse.redirect(`${origin}${next}`);
  }

  // Si no hay código, redirigir a login
  return NextResponse.redirect(`${origin}/login`);
}
