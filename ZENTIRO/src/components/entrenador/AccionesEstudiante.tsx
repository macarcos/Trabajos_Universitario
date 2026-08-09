'use client';

/**
 * Acciones para un estudiante específico
 * Chat, terminar relación, etc.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { terminarRelacionAction } from '@/app/actions/entrenador';
import { useIdioma } from '@/contexts/IdiomaContext';

interface AccionesEstudianteProps {
  estudianteId: string;
}

const TEXTOS = {
  es: {
    enviarMensaje: 'Enviar mensaje',
    terminarRelacion: 'Terminar relación',
    confirmarTitulo: '¿Terminar relación?',
    confirmarDesc: 'El estudiante ya no aparecerá en tu lista y no podrás asignarle rutinas. Esta acción no se puede deshacer.',
    cancelar: 'Cancelar',
    terminando: 'Terminando...',
    terminar: 'Terminar',
  },
  en: {
    enviarMensaje: 'Send message',
    terminarRelacion: 'End relationship',
    confirmarTitulo: 'End relationship?',
    confirmarDesc: "The student will no longer appear in your list and you won't be able to assign them routines. This action cannot be undone.",
    cancelar: 'Cancel',
    terminando: 'Ending...',
    terminar: 'End',
  },
};

export function AccionesEstudiante({ estudianteId }: AccionesEstudianteProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [terminando, setTerminando] = useState(false);

  const handleTerminar = async () => {
    setTerminando(true);
    const resultado = await terminarRelacionAction(estudianteId);

    if (!resultado.error) {
      router.push('/estudiantes');
    } else {
      setTerminando(false);
      setMostrarConfirmar(false);
    }
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setMenuAbierto(!menuAbierto)}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
        </button>

        {menuAbierto && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuAbierto(false)}
            />
            <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-800 rounded-xl shadow-xl z-50 overflow-hidden">
              <Link
                href={`/chat?estudiante=${estudianteId}`}
                className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                {t.enviarMensaje}
              </Link>
              <button
                onClick={() => {
                  setMenuAbierto(false);
                  setMostrarConfirmar(true);
                }}
                className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-400 hover:bg-gray-800 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
                </svg>
                {t.terminarRelacion}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Modal de confirmación */}
      {mostrarConfirmar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-white mb-2">{t.confirmarTitulo}</h3>
            <p className="text-gray-400 text-sm mb-6">
              {t.confirmarDesc}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMostrarConfirmar(false)}
                className="flex-1 py-2 px-4 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                {t.cancelar}
              </button>
              <button
                onClick={handleTerminar}
                disabled={terminando}
                className="flex-1 py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {terminando ? t.terminando : t.terminar}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
