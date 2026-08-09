'use client';

/**
 * Componente de tarjeta reutilizable
 */

import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  children,
  className = '',
  hover = false,
  onClick,
  padding = 'md',
}: CardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const baseClasses = `
    bg-gray-900/50 border border-gray-800 rounded-xl
    ${paddingClasses[padding]}
    ${hover ? 'hover:border-gray-700 hover:bg-gray-900/70 transition-colors cursor-pointer' : ''}
    ${className}
  `;

  if (onClick) {
    return (
      <button onClick={onClick} className={`${baseClasses} w-full text-left`}>
        {children}
      </button>
    );
  }

  return <div className={baseClasses}>{children}</div>;
}

interface CardHeaderProps {
  icono?: ReactNode;
  iconoColor?: string;
  titulo: string;
  subtitulo?: string;
  accion?: ReactNode;
}

export function CardHeader({
  icono,
  iconoColor = 'bg-emerald-500/20 text-emerald-400',
  titulo,
  subtitulo,
  accion,
}: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-4">
        {icono && (
          <div className={`p-3 rounded-lg ${iconoColor}`}>
            {icono}
          </div>
        )}
        <div>
          <h3 className="font-semibold text-white">{titulo}</h3>
          {subtitulo && <p className="text-sm text-gray-500">{subtitulo}</p>}
        </div>
      </div>
      {accion && <div>{accion}</div>}
    </div>
  );
}

interface CardStatProps {
  valor: string | number;
  etiqueta: string;
  cambio?: { valor: number; positivo: boolean };
  icono?: ReactNode;
}

export function CardStat({ valor, etiqueta, cambio, icono }: CardStatProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-2xl font-bold text-white tabular-nums">{valor}</p>
        <p className="text-sm text-gray-500">{etiqueta}</p>
        {cambio && (
          <p className={`text-xs mt-1 ${cambio.positivo ? 'text-green-400' : 'text-red-400'}`}>
            {cambio.positivo ? '+' : ''}{cambio.valor}%
          </p>
        )}
      </div>
      {icono && (
        <div className="p-3 bg-gray-800 rounded-lg text-gray-400">
          {icono}
        </div>
      )}
    </div>
  );
}
