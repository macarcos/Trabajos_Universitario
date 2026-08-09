'use client';

/**
 * Skeleton loaders para estados de carga
 */

interface SkeletonLoaderProps {
  tipo?: 'texto' | 'titulo' | 'parrafo' | 'avatar' | 'tarjeta' | 'lista';
  lineas?: number;
  className?: string;
}

export function SkeletonLoader({
  tipo = 'texto',
  lineas = 1,
  className = '',
}: SkeletonLoaderProps) {
  const baseClass = 'animate-pulse bg-gray-800 rounded';

  switch (tipo) {
    case 'titulo':
      return <div className={`${baseClass} h-8 w-48 ${className}`} />;

    case 'parrafo':
      return (
        <div className={`space-y-2 ${className}`}>
          {Array.from({ length: lineas }).map((_, i) => (
            <div
              key={i}
              className={`${baseClass} h-4`}
              style={{ width: `${Math.random() * 30 + 70}%` }}
            />
          ))}
        </div>
      );

    case 'avatar':
      return <div className={`${baseClass} w-10 h-10 rounded-full ${className}`} />;

    case 'tarjeta':
      return (
        <div className={`${baseClass} p-6 rounded-xl ${className}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gray-700 rounded-lg" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-gray-700 rounded w-24" />
              <div className="h-3 bg-gray-700 rounded w-16" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-700 rounded w-full" />
            <div className="h-3 bg-gray-700 rounded w-3/4" />
          </div>
        </div>
      );

    case 'lista':
      return (
        <div className={`space-y-3 ${className}`}>
          {Array.from({ length: lineas }).map((_, i) => (
            <div key={i} className={`${baseClass} h-16 rounded-lg`} />
          ))}
        </div>
      );

    default:
      return <div className={`${baseClass} h-4 w-full ${className}`} />;
  }
}

/**
 * Skeleton para una rutina completa
 */
export function SkeletonRutina() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-gray-800 rounded w-64" />
      <div className="h-4 bg-gray-800 rounded w-96" />
      <div className="grid gap-4 mt-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-gray-800 rounded-xl p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-700 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-gray-700 rounded w-32" />
                <div className="h-4 bg-gray-700 rounded w-48" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton para generación de IA
 */
export function SkeletonGenerando({ mensaje }: { mensaje: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-emerald-500/20 rounded-full" />
        <div className="absolute inset-0 w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="mt-4 text-gray-400 animate-pulse">{mensaje}</p>
    </div>
  );
}
