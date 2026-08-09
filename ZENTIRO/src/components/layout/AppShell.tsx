'use client';

/**
 * App Shell - Estructura principal de la aplicación
 * Combina Sidebar y Header
 */

import { useState, type ReactNode } from 'react';
import { Sidebar } from '@/components/ui/Sidebar';
import { Header } from '@/components/ui/Header';
import type { RolTipo } from '@/types/database.types';

interface AppShellProps {
  children: ReactNode;
  usuario: {
    nombre: string;
    email: string;
    avatarUrl?: string | null;
    rol: RolTipo;
  };
  creditos: {
    disponibles: number;
    totales: number;
  };
  adminSlug?: string;
}

export function AppShell({ children, usuario, creditos, adminSlug }: AppShellProps) {
  const [sidebarCerrado, setSidebarCerrado] = useState(true);

  return (
    <div className="h-screen bg-gray-950 flex overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        rol={usuario.rol}
        cerrado={sidebarCerrado}
        onToggle={() => setSidebarCerrado(!sidebarCerrado)}
      />

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header
          nombre={usuario.nombre}
          email={usuario.email}
          avatarUrl={usuario.avatarUrl}
          rol={usuario.rol}
          creditos={creditos}
          onToggleSidebar={() => setSidebarCerrado(!sidebarCerrado)}
          adminSlug={adminSlug}
        />

        {/* Contenido de la página */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
