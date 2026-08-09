'use client';

/**
 * Lista de entrenadores a los que el usuario está conectado, con opción de desconectarse
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { salirDeEntrenadorAction } from '@/app/actions/entrenador';
import { Card } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';

interface EntrenadorConectado {
  idEntrenador: string;
  nombre: string | null;
  email: string;
  avatarUrl: string | null;
}

interface MisEntrenadoresProps {
  entrenadores: EntrenadorConectado[];
}

const TEXTOS = {
  es: {
    entrenadorFallback: 'Entrenador',
    cancelar: 'Cancelar',
    saliendo: 'Saliendo...',
    confirmar: 'Confirmar',
    desconectar: 'Desconectar',
  },
  en: {
    entrenadorFallback: 'Trainer',
    cancelar: 'Cancel',
    saliendo: 'Leaving...',
    confirmar: 'Confirm',
    desconectar: 'Disconnect',
  },
};

export function MisEntrenadores({ entrenadores }: MisEntrenadoresProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [desconectandoId, setDesconectandoId] = useState<string | null>(null);
  const [confirmarId, setConfirmarId] = useState<string | null>(null);

  const handleDesconectar = async (idEntrenador: string) => {
    setDesconectandoId(idEntrenador);
    await salirDeEntrenadorAction(idEntrenador);
    setDesconectandoId(null);
    setConfirmarId(null);
    router.refresh();
  };

  return (
    <div className="space-y-3 mb-6">
      {entrenadores.map((ent) => (
        <Card key={ent.idEntrenador}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {ent.avatarUrl ? (
                <img src={ent.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-semibold shrink-0">
                  {(ent.nombre || ent.email)[0]?.toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-medium text-white truncate">{ent.nombre || t.entrenadorFallback}</p>
                <p className="text-sm text-gray-500 truncate">{ent.email}</p>
              </div>
            </div>

            {confirmarId === ent.idEntrenador ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setConfirmarId(null)}
                  className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  {t.cancelar}
                </button>
                <button
                  onClick={() => handleDesconectar(ent.idEntrenador)}
                  disabled={desconectandoId === ent.idEntrenador}
                  className="px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  {desconectandoId === ent.idEntrenador ? t.saliendo : t.confirmar}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmarId(ent.idEntrenador)}
                className="px-3 py-1.5 text-sm text-gray-400 hover:text-red-400 border border-gray-700 hover:border-red-500/30 rounded-lg transition-colors shrink-0"
              >
                {t.desconectar}
              </button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
