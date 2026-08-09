'use client';

/**
 * Modal para enviar (copiar) una rutina de la biblioteca a uno o varios
 * estudiantes conectados a la vez.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { enviarRutinaAEstudiantesAction } from '@/app/actions/biblioteca';
import { Card } from '@/components/ui';
import { useIdioma } from '@/contexts/IdiomaContext';

const TEXTOS = {
  es: {
    enviarTitulo: (nombre: string) => `Enviar "${nombre}"`,
    elegiAQuienes: 'Elegí a quiénes se las mandás. Podés reenviarla cuando quieras.',
    sinEstudiantes: 'Todavía no tenés estudiantes conectados. Compartí tu código de invitación primero.',
    deseleccionarTodos: 'Deseleccionar todos',
    seleccionarTodos: 'Seleccionar todos',
    sinNombre: 'Sin nombre',
    cerrar: 'Cerrar',
    cancelar: 'Cancelar',
    enviando: 'Enviando...',
    enviar: (n: number) => `Enviar (${n})`,
    resultado: (enviados: number, fallidos: number) =>
      `Enviada a ${enviados} estudiante${enviados !== 1 ? 's' : ''}${fallidos ? ` (${fallidos} no se pudieron)` : ''}.`,
  },
  en: {
    enviarTitulo: (nombre: string) => `Send "${nombre}"`,
    elegiAQuienes: 'Choose who to send it to. You can resend it anytime.',
    sinEstudiantes: "You don't have any connected students yet. Share your invitation code first.",
    deseleccionarTodos: 'Deselect all',
    seleccionarTodos: 'Select all',
    sinNombre: 'No name',
    cerrar: 'Close',
    cancelar: 'Cancel',
    enviando: 'Sending...',
    enviar: (n: number) => `Send (${n})`,
    resultado: (enviados: number, fallidos: number) =>
      `Sent to ${enviados} student${enviados !== 1 ? 's' : ''}${fallidos ? ` (${fallidos} failed)` : ''}.`,
  },
};

interface Estudiante {
  id: string;
  nombre: string | null;
  email: string | null;
}

interface EnviarRutinaModalProps {
  rutinaId: string;
  rutinaNombre: string;
  estudiantes: Estudiante[];
  onCerrar: () => void;
}

export function EnviarRutinaModal({ rutinaId, rutinaNombre, estudiantes, onCerrar }: EnviarRutinaModalProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [seleccionados, setSeleccionados] = useState<Set<string>>(new Set());
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);

  const toggle = (id: string) => {
    setSeleccionados((prev) => {
      const nuevo = new Set(prev);
      if (nuevo.has(id)) nuevo.delete(id);
      else nuevo.add(id);
      return nuevo;
    });
  };

  const seleccionarTodos = () => {
    setSeleccionados(seleccionados.size === estudiantes.length ? new Set() : new Set(estudiantes.map((e) => e.id)));
  };

  const handleEnviar = async () => {
    if (seleccionados.size === 0) return;
    setEnviando(true);
    setError(null);

    const res = await enviarRutinaAEstudiantesAction(rutinaId, [...seleccionados]);

    if (res.error) {
      setError(res.error);
      setEnviando(false);
      return;
    }

    setResultado(t.resultado(res.enviados ?? 0, res.fallidos ?? 0));
    setEnviando(false);
    router.refresh();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full max-h-[80vh] flex flex-col">
        <h3 className="text-lg font-semibold text-white mb-1">{t.enviarTitulo(rutinaNombre)}</h3>
        <p className="text-sm text-gray-400 mb-4">{t.elegiAQuienes}</p>

        {estudiantes.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">
            {t.sinEstudiantes}
          </p>
        ) : (
          <>
            <button
              onClick={seleccionarTodos}
              className="text-sm text-emerald-400 hover:text-emerald-300 mb-3 text-left"
            >
              {seleccionados.size === estudiantes.length ? t.deseleccionarTodos : t.seleccionarTodos}
            </button>

            <div className="flex-1 overflow-y-auto space-y-2 mb-4">
              {estudiantes.map((est) => (
                <label
                  key={est.id}
                  className="flex items-center gap-3 p-2.5 bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={seleccionados.has(est.id)}
                    onChange={() => toggle(est.id)}
                    className="w-4 h-4 accent-emerald-500"
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{est.nombre || t.sinNombre}</p>
                    <p className="text-xs text-gray-500 truncate">{est.email}</p>
                  </div>
                </label>
              ))}
            </div>
          </>
        )}

        {error && (
          <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {resultado && (
          <div className="mb-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
            <p className="text-emerald-400 text-sm">{resultado}</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onCerrar}
            className="flex-1 py-2 px-4 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            {resultado ? t.cerrar : t.cancelar}
          </button>
          {!resultado && (
            <button
              onClick={handleEnviar}
              disabled={enviando || seleccionados.size === 0}
              className="flex-1 py-2 px-4 bg-emerald-500 text-black font-semibold rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50"
            >
              {enviando ? t.enviando : t.enviar(seleccionados.size)}
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
