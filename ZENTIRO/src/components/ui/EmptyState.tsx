'use client';

/**
 * Estado vacío para cuando no hay datos
 */

import Link from 'next/link';

interface EmptyStateProps {
  icono?: React.ReactNode;
  titulo: string;
  descripcion: string;
  accion?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

export function EmptyState({ icono, titulo, descripcion, accion }: EmptyStateProps) {
  const iconoDefault = (
    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
      />
    </svg>
  );

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-20 h-20 bg-gray-800 rounded-2xl flex items-center justify-center text-gray-500 mb-4">
        {icono || iconoDefault}
      </div>

      <h3 className="text-lg font-semibold text-white mb-1">{titulo}</h3>
      <p className="text-gray-400 text-sm max-w-sm mb-6">{descripcion}</p>

      {accion && (
        accion.href ? (
          <Link
            href={accion.href}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-medium rounded-lg transition-colors"
          >
            {accion.label}
          </Link>
        ) : (
          <button
            onClick={accion.onClick}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-medium rounded-lg transition-colors"
          >
            {accion.label}
          </button>
        )
      )}
    </div>
  );
}
