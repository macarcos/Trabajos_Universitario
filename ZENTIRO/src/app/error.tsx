'use client';

/**
 * Página de error global
 */

import { useEffect } from 'react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log del error para debugging (en producción enviar a servicio de monitoreo)
    console.error('Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-red-400 font-semibold mb-4">Error</p>
        <h1 className="text-4xl font-bold text-white mb-4">
          Algo salió mal
        </h1>
        <p className="text-gray-400 mb-8 max-w-md">
          Ha ocurrido un error inesperado. Por favor, intenta de nuevo.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={reset}
            className="px-6 py-3 bg-emerald-500 text-black font-semibold rounded-lg hover:bg-emerald-400 transition-colors"
          >
            Intentar de nuevo
          </button>
          <Link
            href="/"
            className="px-6 py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
          >
            Ir al inicio
          </Link>
        </div>
        {error.digest && (
          <p className="mt-8 text-gray-600 text-sm">
            Código de error: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
