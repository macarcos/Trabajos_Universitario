/**
 * Layout para el panel de administración
 * Verifica el rol de admin en el servidor (doble verificación)
 */

import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import type { ReactNode } from 'react';

// Slug ofuscado desde variable de entorno
const ADMIN_SLUG = process.env.ADMIN_ROUTE_SLUG || 'panel-admin-secreto';

interface AdminLayoutProps {
  children: ReactNode;
  params: Promise<{ adminSlug: string }>;
}

const NAV_ITEMS = [
  { href: '', label: 'Dashboard', icono: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { href: '/usuarios', label: 'Usuarios', icono: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  { href: '/suscripciones', label: 'Suscripciones', icono: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
  { href: '/logs-ia', label: 'Logs IA', icono: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  { href: '/seguridad', label: 'Seguridad', icono: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
];

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { adminSlug } = await params;

  // Verificar que el slug coincida (no revelar que existe la ruta)
  if (adminSlug !== ADMIN_SLUG) {
    notFound();
  }

  const supabase = await createClient();

  // Obtener usuario actual
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // VERIFICACION EN SERVIDOR: Obtener rol directamente de la DB
  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as { rol: string } | null;

  // Si no es admin, mostrar 404 (no revelar que existe la ruta)
  if (perfil?.rol !== 'admin') {
    notFound();
  }

  const baseUrl = `/${adminSlug}`;

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header del admin */}
      <header className="border-b border-gray-800 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-red-500/20 rounded flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-red-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <span className="font-semibold text-white">Panel Admin</span>
              </div>
              <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs font-medium rounded">
                Acceso restringido
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">{user.email}</span>
              <Link
                href="/dashboard"
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Volver al dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Navegación */}
      <nav className="border-b border-gray-800 bg-gray-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto py-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={`${baseUrl}${item.href}`}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icono} />
                </svg>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Contenido */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
