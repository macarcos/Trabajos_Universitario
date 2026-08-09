'use client';

/**
 * Contador de estudiantes con barra de progreso
 * Muestra X/10 estudiantes gratis
 */

import Link from 'next/link';
import { useIdioma } from '@/contexts/IdiomaContext';

interface ContadorEstudiantesProps {
  activos: number;
  maximo: number;
  className?: string;
}

const TEXTOS = {
  es: {
    estudiantes: 'Estudiantes',
    slotsUsados: (activos: number, maximo: number) => `${activos} de ${maximo} slots usados`,
    ampliar: 'Ampliar →',
    limiteAlcanzado: 'Has alcanzado el límite de tu plan. Mejora para agregar más estudiantes.',
    teQuedan: (n: number) => `Te quedan ${n} slot(s) disponibles.`,
  },
  en: {
    estudiantes: 'Students',
    slotsUsados: (activos: number, maximo: number) => `${activos} of ${maximo} slots used`,
    ampliar: 'Upgrade →',
    limiteAlcanzado: "You've reached your plan's limit. Upgrade to add more students.",
    teQuedan: (n: number) => `You have ${n} slot(s) left.`,
  },
};

export function ContadorEstudiantes({ activos, maximo, className = '' }: ContadorEstudiantesProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const porcentaje = maximo > 0 ? Math.round((activos / maximo) * 100) : 0;
  const estaLleno = activos >= maximo;

  return (
    <div className={`bg-gray-900/50 border border-gray-800 rounded-xl p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${estaLleno ? 'bg-orange-500/20' : 'bg-emerald-500/20'}`}>
            <svg
              className={`w-5 h-5 ${estaLleno ? 'text-orange-400' : 'text-emerald-400'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <div>
            <p className="text-white font-medium">{t.estudiantes}</p>
            <p className="text-sm text-gray-500">
              {t.slotsUsados(activos, maximo)}
            </p>
          </div>
        </div>

        {estaLleno && (
          <Link
            href="/suscripcion"
            className="text-sm text-orange-400 hover:text-orange-300 font-medium"
          >
            {t.ampliar}
          </Link>
        )}
      </div>

      {/* Barra de progreso */}
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            estaLleno
              ? 'bg-gradient-to-r from-orange-500 to-orange-600'
              : porcentaje >= 80
                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600'
                : 'bg-gradient-to-r from-emerald-400 to-emerald-500'
          }`}
          style={{ width: `${Math.min(porcentaje, 100)}%` }}
        />
      </div>

      {/* Mensaje */}
      {estaLleno ? (
        <p className="text-xs text-orange-400 mt-2">
          {t.limiteAlcanzado}
        </p>
      ) : maximo - activos <= 2 ? (
        <p className="text-xs text-yellow-400 mt-2">
          {t.teQuedan(maximo - activos)}
        </p>
      ) : null}
    </div>
  );
}
