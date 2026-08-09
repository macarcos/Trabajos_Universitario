'use client';

/**
 * Selector de idioma
 */

import { useState, useRef, useEffect } from 'react';
import { IDIOMAS, NOMBRES_IDIOMAS, BANDERAS_IDIOMAS, type Idioma } from '@/lib/i18n';

interface SelectorIdiomaProps {
  idiomaActual: Idioma;
  onChange: (idioma: Idioma) => void;
  variante?: 'normal' | 'compacto';
}

export function SelectorIdioma({
  idiomaActual,
  onChange,
  variante = 'normal',
}: SelectorIdiomaProps) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickFuera = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAbierto(false);
      }
    };

    document.addEventListener('mousedown', handleClickFuera);
    return () => document.removeEventListener('mousedown', handleClickFuera);
  }, []);

  const handleSeleccionar = (idioma: Idioma) => {
    onChange(idioma);
    setAbierto(false);
  };

  if (variante === 'compacto') {
    return (
      <div ref={ref} className="relative">
        <button
          onClick={() => setAbierto(!abierto)}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          title="Cambiar idioma"
        >
          <span className="text-lg">{BANDERAS_IDIOMAS[idiomaActual]}</span>
        </button>

        {abierto && (
          <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 min-w-[120px] z-50">
            {IDIOMAS.map((idioma) => (
              <button
                key={idioma}
                onClick={() => handleSeleccionar(idioma)}
                className={`w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-gray-700 ${
                  idioma === idiomaActual ? 'text-emerald-400' : 'text-white'
                }`}
              >
                <span>{BANDERAS_IDIOMAS[idioma]}</span>
                <span>{NOMBRES_IDIOMAS[idioma]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setAbierto(!abierto)}
        className="flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
      >
        <span className="text-lg">{BANDERAS_IDIOMAS[idiomaActual]}</span>
        <span className="text-sm">{NOMBRES_IDIOMAS[idiomaActual]}</span>
        <svg className={`w-4 h-4 transition-transform ${abierto ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {abierto && (
        <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 min-w-[150px] z-50">
          {IDIOMAS.map((idioma) => (
            <button
              key={idioma}
              onClick={() => handleSeleccionar(idioma)}
              className={`w-full px-4 py-2 text-left text-sm flex items-center gap-3 hover:bg-gray-700 ${
                idioma === idiomaActual ? 'text-emerald-400 bg-gray-700/50' : 'text-white'
              }`}
            >
              <span className="text-lg">{BANDERAS_IDIOMAS[idioma]}</span>
              <span>{NOMBRES_IDIOMAS[idioma]}</span>
              {idioma === idiomaActual && (
                <svg className="w-4 h-4 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
