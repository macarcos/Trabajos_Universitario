'use client';

/**
 * Formulario para que un usuario se una a un entrenador con su código de invitación
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { unirseAEntrenadorAction } from '@/app/actions/entrenador';
import { Card } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';

const TEXTOS = {
  es: {
    titulo: 'Unirme a un entrenador',
    desc: 'Pedile a tu entrenador su código de invitación (ej. FIT-A4X9) y escribilo acá.',
    conectando: 'Conectando...',
    unirme: 'Unirme',
    exito: (nombre: string) => `¡Te conectaste con ${nombre}!`,
  },
  en: {
    titulo: 'Join a trainer',
    desc: 'Ask your trainer for their invitation code (e.g. FIT-A4X9) and type it in here.',
    conectando: 'Connecting...',
    unirme: 'Join',
    exito: (nombre: string) => `You're now connected with ${nombre}!`,
  },
};

export function UnirseEntrenador() {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) return;

    setCargando(true);
    setError(null);
    setExito(null);

    const resultado = await unirseAEntrenadorAction(codigo);

    if (resultado.error) {
      setError(resultado.error);
      setCargando(false);
      return;
    }

    setExito(t.exito(resultado.nombreEntrenador ?? ''));
    setCodigo('');
    setCargando(false);
    router.refresh();
  };

  return (
    <Card>
      <h2 className="text-lg font-semibold text-white mb-1">{t.titulo}</h2>
      <p className="text-sm text-gray-400 mb-4">
        {t.desc}
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase())}
          placeholder="FIT-A4X9"
          maxLength={20}
          className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono tracking-wider placeholder-gray-600 focus:ring-2 focus:ring-emerald-500 focus:border-transparent uppercase"
        />
        <button
          type="submit"
          disabled={cargando || !codigo.trim()}
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {cargando ? t.conectando : t.unirme}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {exito && (
        <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
          <p className="text-emerald-400 text-sm">{exito}</p>
        </div>
      )}
    </Card>
  );
}
