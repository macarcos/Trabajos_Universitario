'use client';

/**
 * Sidebar de navegación
 * Incluye navegación principal y acciones rápidas
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { RolTipo } from '@/types/database.types';

interface SidebarProps {
  rol: RolTipo;
  cerrado?: boolean;
  onToggle?: () => void;
}

interface ItemNav {
  href: string;
  icono: React.ReactNode;
  label: { es: string; en: string };
  roles?: RolTipo[];
}

const ITEMS_PRINCIPALES: ItemNav[] = [
  {
    href: '/dashboard',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
    label: { es: 'Inicio', en: 'Home' },
  },
  {
    href: '/rutinas',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    label: { es: 'Rutinas', en: 'Routines' },
  },
  {
    href: '/dietas',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
      </svg>
    ),
    label: { es: 'Dietas', en: 'Diets' },
  },
  {
    href: '/entrenar',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    label: { es: 'Entrenar', en: 'Train' },
  },
  {
    href: '/historial',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    label: { es: 'Historial', en: 'History' },
  },
  {
    href: '/chat',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    label: { es: 'Chat', en: 'Chat' },
  },
  {
    href: '/estudiantes',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    label: { es: 'Estudiantes', en: 'Students' },
    roles: ['entrenador'],
  },
  {
    href: '/biblioteca',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
    label: { es: 'Mi Biblioteca', en: 'My Library' },
    roles: ['entrenador'],
  },
  {
    href: '/mi-entrenador',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    label: { es: 'Mi Entrenador', en: 'My Trainer' },
    roles: ['usuario'],
  },
];

const ITEMS_CUENTA: ItemNav[] = [
  {
    href: '/configuracion',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    label: { es: 'Configuración', en: 'Settings' },
  },
  {
    href: '/suscripcion',
    icono: (
      <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    label: { es: 'Suscripción', en: 'Subscription' },
  },
];

interface ItemNavLinkProps {
  item: ItemNav;
  activo: boolean;
  idioma: 'es' | 'en';
  onClick?: () => void;
}

function ItemNavLink({ item, activo, idioma, onClick }: ItemNavLinkProps) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      prefetch={true}
      className={`
        relative flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[15px] transition-colors
        ${activo
          ? 'bg-emerald-500/15 text-emerald-400 font-semibold'
          : 'text-gray-400 font-medium hover:bg-gray-800/70 hover:text-white'
        }
      `}
    >
      {activo && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-emerald-400" />
      )}
      <span className="shrink-0 flex items-center justify-center">{item.icono}</span>
      <span className="truncate">{item.label[idioma]}</span>
    </Link>
  );
}

export function Sidebar({ rol, cerrado = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { idioma } = useIdioma();

  const principales = ITEMS_PRINCIPALES.filter(
    (item) => !item.roles || item.roles.includes(rol)
  );

  const esActivo = (href: string) =>
    pathname === href || pathname.startsWith(href + '/');

  const textoCuenta = idioma === 'es' ? 'Cuenta' : 'Account';

  return (
    <>
      {/* Overlay móvil */}
      {!cerrado && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-72 shrink-0 bg-black border-r border-gray-800
          shadow-[4px_0_24px_rgba(0,0,0,0.35)]
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${cerrado ? '-translate-x-full' : 'translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="h-16 shrink-0 flex items-center justify-between px-5 border-b border-gray-800">
          <Link
            href="/dashboard"
            onClick={onToggle}
            prefetch={true}
            className="flex items-center gap-2.5 text-emerald-400"
          >
            <svg
              className="h-8 w-8"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 2L4 8v16l12 6 12-6V8L16 2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16 12a4 4 0 100 8 4 4 0 000-8z"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            <span className="text-xl font-bold tracking-tight text-white">Zentiro</span>
          </Link>

          {/* Botón cerrar móvil */}
          <button
            onClick={onToggle}
            className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navegación (scrollable si no entra todo) */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5">
          {principales.map((item) => (
            <ItemNavLink
              key={item.href}
              item={item}
              activo={esActivo(item.href)}
              idioma={idioma}
              onClick={onToggle}
            />
          ))}

          {/* Sección cuenta */}
          <div className="pt-5 mt-4 border-t border-gray-800 space-y-1.5">
            <p className="px-3.5 mb-1 text-xs font-semibold uppercase tracking-wider text-gray-600">
              {textoCuenta}
            </p>
            {ITEMS_CUENTA.map((item) => (
              <ItemNavLink
                key={item.href}
                item={item}
                activo={esActivo(item.href)}
                idioma={idioma}
                onClick={onToggle}
              />
            ))}
          </div>
        </nav>

        {/* Footer con versión */}
        <div className="shrink-0 border-t border-gray-800 px-5 py-4">
          <p className="text-xs text-gray-600">Zentiro v1.0.0</p>
        </div>
      </aside>
    </>
  );
}
