'use client';

/**
 * Componente de paginación para tablas admin
 */

interface PaginacionProps {
  paginaActual: number;
  totalPaginas: number;
  onCambiarPagina: (pagina: number) => void;
}

export function Paginacion({ paginaActual, totalPaginas, onCambiarPagina }: PaginacionProps) {
  if (totalPaginas <= 1) return null;

  const paginas: (number | 'ellipsis')[] = [];

  // Mostrar primera página
  paginas.push(1);

  // Elipsis si hay gap
  if (paginaActual > 3) {
    paginas.push('ellipsis');
  }

  // Páginas alrededor de la actual
  for (let i = Math.max(2, paginaActual - 1); i <= Math.min(totalPaginas - 1, paginaActual + 1); i++) {
    if (!paginas.includes(i)) {
      paginas.push(i);
    }
  }

  // Elipsis si hay gap
  if (paginaActual < totalPaginas - 2) {
    paginas.push('ellipsis');
  }

  // Mostrar última página
  if (totalPaginas > 1 && !paginas.includes(totalPaginas)) {
    paginas.push(totalPaginas);
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      {/* Anterior */}
      <button
        onClick={() => onCambiarPagina(paginaActual - 1)}
        disabled={paginaActual === 1}
        className="p-2 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-gray-400"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Páginas */}
      {paginas.map((pagina, index) => (
        pagina === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} className="px-2 text-gray-500">...</span>
        ) : (
          <button
            key={pagina}
            onClick={() => onCambiarPagina(pagina)}
            className={`w-10 h-10 rounded-lg font-medium transition-colors ${
              pagina === paginaActual
                ? 'bg-emerald-500 text-black'
                : 'hover:bg-gray-800 text-gray-400'
            }`}
          >
            {pagina}
          </button>
        )
      ))}

      {/* Siguiente */}
      <button
        onClick={() => onCambiarPagina(paginaActual + 1)}
        disabled={paginaActual === totalPaginas}
        className="p-2 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-gray-400"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
