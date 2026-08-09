'use client';

/**
 * Contexto de idioma para toda la app
 * El valor inicial viene del servidor (cookie o perfiles.idioma)
 */

import { createContext, useContext, useState, useTransition, type ReactNode } from 'react';
import type { Idioma } from '@/lib/i18n';
import { establecerIdiomaAction } from '@/app/actions/idioma';

interface IdiomaContextValue {
  idioma: Idioma;
  cambiarIdioma: (idioma: Idioma) => void;
  cambiando: boolean;
}

const IdiomaContext = createContext<IdiomaContextValue | null>(null);

interface IdiomaProviderProps {
  idiomaInicial: Idioma;
  children: ReactNode;
}

export function IdiomaProvider({ idiomaInicial, children }: IdiomaProviderProps) {
  const [idioma, setIdioma] = useState<Idioma>(idiomaInicial);
  const [cambiando, startTransition] = useTransition();

  const cambiarIdioma = (nuevoIdioma: Idioma) => {
    setIdioma(nuevoIdioma);
    startTransition(() => {
      establecerIdiomaAction(nuevoIdioma);
    });
  };

  return (
    <IdiomaContext.Provider value={{ idioma, cambiarIdioma, cambiando }}>
      {children}
    </IdiomaContext.Provider>
  );
}

export function useIdioma(): IdiomaContextValue {
  const contexto = useContext(IdiomaContext);
  if (!contexto) {
    throw new Error('useIdioma debe usarse dentro de <IdiomaProvider>');
  }
  return contexto;
}
