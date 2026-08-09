'use client';

/**
 * Barra de créditos animada
 * Muestra el uso de créditos con animación
 */

import { useEffect, useState } from 'react';
import { useIdioma } from '@/contexts/IdiomaContext';

interface BarraCreditosProps {
  disponibles: number;
  totales: number;
  compacto?: boolean;
}

export function BarraCreditos({
  disponibles,
  totales,
  compacto = false,
}: BarraCreditosProps) {
  const { idioma } = useIdioma();
  const [animado, setAnimado] = useState(0);
  const usados = totales - disponibles;
  const porcentaje = totales > 0 ? Math.round((usados / totales) * 100) : 0;

  useEffect(() => {
    const timeout = setTimeout(() => setAnimado(porcentaje), 100);
    return () => clearTimeout(timeout);
  }, [porcentaje]);

  const getColor = () => {
    if (porcentaje >= 90) return 'from-red-500 to-red-600';
    if (porcentaje >= 70) return 'from-orange-500 to-orange-600';
    return 'from-emerald-400 to-emerald-500';
  };

  const textos = {
    es: { creditos: 'Créditos', de: 'de', usados: 'usados' },
    en: { creditos: 'Credits', de: 'of', usados: 'used' },
  };
  const t = textos[idioma];

  if (compacto) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${getColor()} transition-all duration-500 ease-out`}
            style={{ width: `${animado}%` }}
          />
        </div>
        <span className="text-xs text-gray-400 tabular-nums">
          {disponibles}/{totales}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col">
        <span className="text-xs text-gray-500">{t.creditos}</span>
        <span className="text-sm font-medium text-white tabular-nums">
          {disponibles} {t.de} {totales}
        </span>
      </div>
      <div className="w-24 h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${getColor()} transition-all duration-500 ease-out`}
          style={{ width: `${animado}%` }}
        />
      </div>
      {porcentaje >= 80 && (
        <span className="text-xs text-orange-400 animate-pulse">
          {porcentaje}% {t.usados}
        </span>
      )}
    </div>
  );
}
