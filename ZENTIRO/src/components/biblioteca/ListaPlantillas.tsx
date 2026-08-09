'use client';

/**
 * Lista de rutinas de la biblioteca del entrenador: cada tarjeta permite
 * editar, eliminar, enviar a estudiantes, y ver a quiénes ya se les envió.
 */

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui';
import { EnviarRutinaModal } from './EnviarRutinaModal';
import { eliminarPlantillaAction } from '@/app/actions/biblioteca';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { ObjetivoTipo, NivelTipo } from '@/types/database.types';

interface Estudiante {
  id: string;
  nombre: string | null;
  email: string | null;
}

interface Plantilla {
  id: string;
  nombre: string;
  descripcion: string | null;
  objetivo: ObjetivoTipo | null;
  nivel: NivelTipo | null;
  creado_en: string;
  cantidadEjercicios: number;
  enviadaA: Estudiante[];
}

interface ListaPlantillasProps {
  plantillas: Plantilla[];
  estudiantesConectados: Estudiante[];
}

const objetivoEmoji: Record<ObjetivoTipo, string> = {
  perder_peso: '🔥',
  perder_grasa: '🥵',
  ganar_musculo: '💪',
  recomposicion: '🔄',
  mantener: '⚖️',
  resistencia: '🏃',
  flexibilidad: '🧘',
};

const TEXTOS = {
  es: {
    nivel: {
      principiante: 'Principiante',
      intermedio: 'Intermedio',
      avanzado: 'Avanzado',
    } as Record<NivelTipo, string>,
    ejercicios: (n: number) => `${n} ejercicio${n === 1 ? '' : 's'}`,
    enviadaA: (n: number) => `Enviada a ${n} estudiante${n === 1 ? '' : 's'}:`,
    enviar: 'Enviar',
    editar: 'Editar',
    eliminar: 'Eliminar',
    confirmarTitulo: '¿Eliminar rutina de la biblioteca?',
    confirmarDesc: 'Esta acción no se puede deshacer. Las copias que ya les enviaste a estudiantes NO se borran.',
    cancelar: 'Cancelar',
    eliminando: 'Eliminando...',
    locale: 'es-ES',
  },
  en: {
    nivel: {
      principiante: 'Beginner',
      intermedio: 'Intermediate',
      avanzado: 'Advanced',
    } as Record<NivelTipo, string>,
    ejercicios: (n: number) => `${n} exercise${n === 1 ? '' : 's'}`,
    enviadaA: (n: number) => `Sent to ${n} student${n === 1 ? '' : 's'}:`,
    enviar: 'Send',
    editar: 'Edit',
    eliminar: 'Delete',
    confirmarTitulo: 'Delete routine from library?',
    confirmarDesc: 'This action cannot be undone. Copies already sent to students will NOT be deleted.',
    cancelar: 'Cancel',
    eliminando: 'Deleting...',
    locale: 'en-US',
  },
};

export function ListaPlantillas({ plantillas, estudiantesConectados }: ListaPlantillasProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [enviarModalId, setEnviarModalId] = useState<string | null>(null);
  const [confirmarBorrarId, setConfirmarBorrarId] = useState<string | null>(null);
  const [borrando, setBorrando] = useState(false);

  const handleEliminar = async (id: string) => {
    setBorrando(true);
    await eliminarPlantillaAction(id);
    setBorrando(false);
    setConfirmarBorrarId(null);
    router.refresh();
  };

  const plantillaSeleccionada = plantillas.find((p) => p.id === enviarModalId);

  return (
    <div className="space-y-4">
      {plantillas.map((p) => (
        <Card key={p.id}>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {p.objetivo && <span className="text-lg">{objetivoEmoji[p.objetivo]}</span>}
                <h3 className="font-semibold text-white">{p.nombre}</h3>
              </div>
              {p.descripcion && <p className="text-sm text-gray-400 mb-2 line-clamp-2">{p.descripcion}</p>}
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span>{t.ejercicios(p.cantidadEjercicios)}</span>
                {p.nivel && <span>{t.nivel[p.nivel]}</span>}
                <span>{new Date(p.creado_en).toLocaleDateString(t.locale)}</span>
              </div>

              {p.enviadaA.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-800">
                  <p className="text-xs text-gray-500 mb-1.5">
                    {t.enviadaA(p.enviadaA.length)}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.enviadaA.map((est) => (
                      <span key={est.id} className="px-2 py-0.5 bg-gray-800 text-gray-300 text-xs rounded-full">
                        {est.nombre || est.email}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setEnviarModalId(p.id)}
                className="px-3 py-1.5 text-sm bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg transition-colors"
              >
                {t.enviar}
              </button>
              <Link
                href={`/biblioteca/${p.id}/editar`}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                title={t.editar}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
              <button
                onClick={() => setConfirmarBorrarId(p.id)}
                className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                title={t.eliminar}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </Card>
      ))}

      {plantillaSeleccionada && (
        <EnviarRutinaModal
          rutinaId={plantillaSeleccionada.id}
          rutinaNombre={plantillaSeleccionada.nombre}
          estudiantes={estudiantesConectados}
          onCerrar={() => setEnviarModalId(null)}
        />
      )}

      {confirmarBorrarId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-sm w-full">
            <h3 className="text-lg font-semibold text-white mb-2">{t.confirmarTitulo}</h3>
            <p className="text-gray-400 text-sm mb-6">
              {t.confirmarDesc}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmarBorrarId(null)}
                className="flex-1 py-2 px-4 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                {t.cancelar}
              </button>
              <button
                onClick={() => handleEliminar(confirmarBorrarId)}
                disabled={borrando}
                className="flex-1 py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {borrando ? t.eliminando : t.eliminar}
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
