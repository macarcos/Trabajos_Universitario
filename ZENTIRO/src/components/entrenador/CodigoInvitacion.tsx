'use client';

/**
 * Muestra el código de invitación fijo del entrenador, con botón de copiar.
 * El código nunca cambia: se genera una sola vez en el servidor (trigger de
 * base de datos) y se muestra tal cual, sin ningún botón para regenerarlo.
 */

import { useState } from 'react';
import { Card } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';

interface CodigoInvitacionProps {
  codigo: string | null;
}

const TEXTOS = {
  es: {
    generando: 'Tu código de invitación se está generando. Recargá la página en unos segundos.',
    tuCodigo: 'Tu código de invitación',
    compartilo: 'Compartilo con tus estudiantes para que se unan desde "Mi Entrenador"',
    copiarCodigo: 'Copiar código',
  },
  en: {
    generando: 'Your invitation code is being generated. Reload the page in a few seconds.',
    tuCodigo: 'Your invitation code',
    compartilo: 'Share it with your students so they can join from "My Trainer"',
    copiarCodigo: 'Copy code',
  },
};

export function CodigoInvitacion({ codigo }: CodigoInvitacionProps) {
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [copiado, setCopiado] = useState(false);

  if (!codigo) {
    return (
      <Card className="mb-6">
        <p className="text-sm text-gray-400">
          {t.generando}
        </p>
      </Card>
    );
  }

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Sin acceso al portapapeles: no rompe nada, el código igual se ve en pantalla
    }
  };

  return (
    <Card className="mb-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-sm font-medium text-gray-300 mb-1">{t.tuCodigo}</p>
          <p className="text-xs text-gray-500">
            {t.compartilo}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xl font-bold tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-2">
            {codigo}
          </span>
          <button
            onClick={handleCopiar}
            className="p-2.5 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
            title={t.copiarCodigo}
          >
            {copiado ? (
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </Card>
  );
}
