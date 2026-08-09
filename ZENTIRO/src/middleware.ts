/**
 * Middleware de Next.js para autenticación y autorización
 * Protege rutas por rol y maneja redirecciones
 */

import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

// Rutas públicas (no requieren autenticación)
const RUTAS_PUBLICAS = [
  '/',
  '/login',
  '/registro',
  '/recuperar-contrasena',
  '/verificar-email',
  '/restablecer-contrasena',
  '/auth/callback',
  '/api/webhooks',
  '/privacidad',
  '/terminos',
  '/reembolsos',
  '/cookies',
];

// Rutas que requieren autenticación pero NO verificación de email
const RUTAS_SIN_VERIFICACION = [
  '/verificar-email',
  '/auth/callback',
];

// Prefijos de rutas públicas
const PREFIJOS_PUBLICOS = [
  '/api/webhooks',
  '/_next',
  '/favicon',
];

// Slug ofuscado para admin (desde variable de entorno)
const ADMIN_SLUG = process.env.ADMIN_ROUTE_SLUG || 'panel-admin-secreto';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permitir archivos estáticos y assets
  if (
    pathname.includes('.') ||
    PREFIJOS_PUBLICOS.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  // Actualizar sesión y obtener usuario
  const { supabaseResponse, user, supabase } = await updateSession(request);

  // Verificar si es ruta pública
  const esRutaPublica = RUTAS_PUBLICAS.some(
    (ruta) => pathname === ruta || pathname.startsWith(ruta + '/')
  );

  // Si no hay usuario y la ruta no es pública, redirigir a login
  if (!user && !esRutaPublica) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Si hay usuario y está en página de auth, redirigir a dashboard
  if (user && (pathname === '/login' || pathname === '/registro')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Si hay usuario, verificar email y rol
  if (user) {
    // Obtener perfil del usuario para rol y onboarding (el estado de verificación
    // de email se lee de Supabase Auth directamente, no de esta fila — ver abajo)
    const { data: perfil } = await supabase
      .from('perfiles')
      .select('rol, onboarding_completado')
      .eq('id', user.id)
      .single();

    // Si no tiene perfil, algo salió mal - redirigir a login
    if (!perfil) {
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Fuente real de verificación: Supabase Auth (user.email_confirmed_at), NO
    // la columna perfiles.email_verificado — esa columna puede quedar
    // desactualizada según el flujo de confirmación que haya usado el usuario
    // (por eso "verifica tu email" quedaba en loop aunque Supabase ya lo había
    // confirmado). Hay un trigger de DB que mantiene la columna sincronizada
    // para otras partes de la app, pero acá siempre usamos la fuente directa.
    const emailVerificado = user.email_confirmed_at != null;

    // Verificar si el email está verificado (excepto rutas específicas)
    const requiereVerificacion = !RUTAS_SIN_VERIFICACION.some(
      (ruta) => pathname === ruta || pathname.startsWith(ruta)
    );

    if (requiereVerificacion && !emailVerificado && !esRutaPublica) {
      return NextResponse.redirect(new URL('/verificar-email', request.url));
    }

    // Si el email está verificado pero no completó onboarding
    if (
      emailVerificado &&
      !perfil.onboarding_completado &&
      !pathname.startsWith('/onboarding') &&
      !esRutaPublica &&
      !pathname.startsWith('/auth')
    ) {
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }

    // Proteger ruta de admin
    const esRutaAdmin = pathname.startsWith(`/${ADMIN_SLUG}`);
    if (esRutaAdmin && perfil.rol !== 'admin') {
      // No revelar que la ruta existe - mostrar 404
      return NextResponse.redirect(new URL('/404', request.url));
    }

    // Proteger rutas de entrenador
    if (pathname.startsWith('/entrenador') && perfil.rol === 'usuario') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Agregar headers con información del rol (para uso interno)
    supabaseResponse.headers.set('x-user-role', perfil.rol);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Coincide con todas las rutas excepto:
     * - _next/static (archivos estáticos)
     * - _next/image (optimización de imágenes)
     * - favicon.ico, sitemap.xml, robots.txt
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
