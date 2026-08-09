'use client';

/**
 * Tarjeta de KPI para el dashboard admin
 */

interface TarjetaKPIProps {
  titulo: string;
  valor: string | number;
  subtitulo?: string;
  icono: React.ReactNode;
  color?: 'emerald' | 'blue' | 'purple' | 'orange' | 'red';
  tendencia?: {
    valor: number;
    positivo: boolean;
  };
}

const colores = {
  emerald: 'bg-emerald-500/20 text-emerald-400',
  blue: 'bg-blue-500/20 text-blue-400',
  purple: 'bg-purple-500/20 text-purple-400',
  orange: 'bg-orange-500/20 text-orange-400',
  red: 'bg-red-500/20 text-red-400',
};

export function TarjetaKPI({
  titulo,
  valor,
  subtitulo,
  icono,
  color = 'emerald',
  tendencia,
}: TarjetaKPIProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400">{titulo}</p>
          <p className="text-3xl font-bold text-white mt-2">{valor}</p>
          {subtitulo && (
            <p className="text-sm text-gray-500 mt-1">{subtitulo}</p>
          )}
          {tendencia && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${tendencia.positivo ? 'text-green-400' : 'text-red-400'}`}>
              <svg className={`w-4 h-4 ${tendencia.positivo ? '' : 'rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              <span>{Math.abs(tendencia.valor)}%</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colores[color]}`}>
          {icono}
        </div>
      </div>
    </div>
  );
}
