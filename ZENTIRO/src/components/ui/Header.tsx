'use client';

/**
 * Header de la aplicación
 * Incluye barra de créditos, menú de usuario y toggle de sidebar
 */

import { useState } from 'react';
import Link from 'next/link';
import { BarraCreditos } from './BarraCreditos';
import { SelectorIdioma } from './SelectorIdioma';
import { cerrarSesion } from '@/app/actions/auth';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { RolTipo } from '@/types/database.types';

interface HeaderProps {
  nombre: string;
  email: string;
  avatarUrl?: string | null;
  rol: RolTipo;
  creditos: {
    disponibles: number;
    totales: number;
  };
  onToggleSidebar?: () => void;
  adminSlug?: string;
}

export function Header({
  nombre,
  email,
  avatarUrl,
  rol,
  creditos,
  onToggleSidebar,
  adminSlug,
}: HeaderProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { idioma, cambiarIdioma } = useIdioma();

  const textos = {
    es: {
      perfil: 'Mi perfil',
      configuracion: 'Configuración',
      suscripcion: 'Suscripción',
      admin: 'Panel Admin',
      cerrarSesion: 'Cerrar sesión',
    },
    en: {
      perfil: 'My profile',
      configuracion: 'Settings',
      suscripcion: 'Subscription',
      admin: 'Admin Panel',
      cerrarSesion: 'Log out',
    },
  };
  const t = textos[idioma];

  const iniciales = nombre
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="h-16 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-30">
      <div className="h-full px-4 flex items-center justify-between">
        {/* Izquierda: Toggle sidebar + Título */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Barra de créditos - visible en escritorio */}
          <div className="hidden sm:block">
            <BarraCreditos
              disponibles={creditos.disponibles}
              totales={creditos.totales}
            />
          </div>
        </div>

        {/* Derecha: Usuario */}
        <div className="flex items-center gap-4">
          {/* Barra de créditos compacta - móvil */}
          <div className="sm:hidden">
            <BarraCreditos
              disponibles={creditos.disponibles}
              totales={creditos.totales}
              compacto
            />
          </div>

          {/* Selector de idioma rápido */}
          <SelectorIdioma
            idiomaActual={idioma}
            onChange={cambiarIdioma}
            variante="compacto"
          />

          {/* Menú de usuario */}
          <div className="relative">
            <button
              onClick={() => setMenuAbierto(!menuAbierto)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={nombre}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-sm font-medium">
                  {iniciales}
                </div>
              )}
              <span className="hidden md:block text-sm text-gray-300 max-w-[120px] truncate">
                {nombre}
              </span>
              <svg
                className={`w-4 h-4 text-gray-500 transition-transform ${menuAbierto ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown */}
            {menuAbierto && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuAbierto(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-gray-900 border border-gray-800 rounded-xl shadow-xl z-50 overflow-hidden">
                  {/* Info usuario */}
                  <div className="p-3 border-b border-gray-800">
                    <p className="text-sm font-medium text-white truncate">{nombre}</p>
                    <p className="text-xs text-gray-500 truncate">{email}</p>
                  </div>

                  {/* Links */}
                  <div className="p-2">
                    <Link
                      href="/perfil"
                      onClick={() => setMenuAbierto(false)}
                      prefetch={true}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {t.perfil}
                    </Link>

                    <Link
                      href="/configuracion"
                      onClick={() => setMenuAbierto(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {t.configuracion}
                    </Link>

                    <Link
                      href="/suscripcion"
                      onClick={() => setMenuAbierto(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      {t.suscripcion}
                    </Link>

                    {rol === 'admin' && adminSlug && (
                      <Link
                        href={`/${adminSlug}`}
                        onClick={() => setMenuAbierto(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {t.admin}
                      </Link>
                    )}
                  </div>

                  {/* Cerrar sesión */}
                  <div className="p-2 border-t border-gray-800">
                    <form action={cerrarSesion}>
                      <button
                        type="submit"
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white rounded-lg transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        {t.cerrarSesion}
                      </button>
                    </form>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
