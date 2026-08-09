'use client';

/**
 * Componente para asignar rutinas a un estudiante
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { asignarRutinaAction, crearRutinaParaEstudianteAction } from '@/app/actions/entrenador';
import { useIdioma } from '@/contexts/IdiomaContext';

interface RutinaDisponible {
  id: string;
  nombre: string;
  descripcion: string | null;
}

interface AsignarRutinaProps {
  estudianteId: string;
  rutinasDisponibles: RutinaDisponible[];
}

const TEXTOS = {
  es: {
    asignarRutina: 'Asignar rutina',
    asignarExistente: 'Asignar existente',
    crearNueva: 'Crear nueva',
    sinRutinas: 'No tienes rutinas disponibles. Crea una primero.',
    asignando: 'Asignando...',
    nombreLabel: 'Nombre de la rutina',
    nombrePlaceholder: 'Ej: Rutina de fuerza',
    descripcionLabel: 'Descripción (opcional)',
    descripcionPlaceholder: 'Describe la rutina...',
    creando: 'Creando...',
    crearYAsignar: 'Crear y asignar',
  },
  en: {
    asignarRutina: 'Assign routine',
    asignarExistente: 'Assign existing',
    crearNueva: 'Create new',
    sinRutinas: "You don't have any routines available. Create one first.",
    asignando: 'Assigning...',
    nombreLabel: 'Routine name',
    nombrePlaceholder: 'E.g: Strength routine',
    descripcionLabel: 'Description (optional)',
    descripcionPlaceholder: 'Describe the routine...',
    creando: 'Creating...',
    crearYAsignar: 'Create and assign',
  },
};

export function AsignarRutina({ estudianteId, rutinasDisponibles }: AsignarRutinaProps) {
  const router = useRouter();
  const { idioma } = useIdioma();
  const t = TEXTOS[idioma];
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modo, setModo] = useState<'asignar' | 'crear'>('asignar');
  const [rutinaSeleccionada, setRutinaSeleccionada] = useState<string>('');
  const [nuevaRutina, setNuevaRutina] = useState({ nombre: '', descripcion: '' });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAsignar = async () => {
    if (!rutinaSeleccionada) return;

    setCargando(true);
    setError(null);

    const resultado = await asignarRutinaAction(estudianteId, rutinaSeleccionada);

    if (resultado.error) {
      setError(resultado.error);
      setCargando(false);
    } else {
      setModalAbierto(false);
      setRutinaSeleccionada('');
      setCargando(false);
      router.refresh();
    }
  };

  const handleCrear = async () => {
    if (!nuevaRutina.nombre.trim()) return;

    setCargando(true);
    setError(null);

    const resultado = await crearRutinaParaEstudianteAction(estudianteId, {
      nombre: nuevaRutina.nombre,
      descripcion: nuevaRutina.descripcion || undefined,
    });

    if (resultado.error) {
      setError(resultado.error);
      setCargando(false);
    } else {
      setModalAbierto(false);
      setNuevaRutina({ nombre: '', descripcion: '' });
      setCargando(false);
      if (resultado.rutinaId) {
        router.push(`/rutinas/${resultado.rutinaId}`);
      } else {
        router.refresh();
      }
    }
  };

  return (
    <>
      <button
        onClick={() => setModalAbierto(true)}
        className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-medium rounded-lg transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        {t.asignarRutina}
      </button>

      {/* Modal */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{t.asignarRutina}</h3>
              <button
                onClick={() => {
                  setModalAbierto(false);
                  setError(null);
                }}
                className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setModo('asignar')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  modo === 'asignar'
                    ? 'bg-emerald-500 text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {t.asignarExistente}
              </button>
              <button
                onClick={() => setModo('crear')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  modo === 'crear'
                    ? 'bg-emerald-500 text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {t.crearNueva}
              </button>
            </div>

            {modo === 'asignar' ? (
              <>
                {rutinasDisponibles.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">
                    {t.sinRutinas}
                  </p>
                ) : (
                  <div className="space-y-2 mb-4">
                    {rutinasDisponibles.map((rutina) => (
                      <button
                        key={rutina.id}
                        onClick={() => setRutinaSeleccionada(rutina.id)}
                        className={`w-full p-3 rounded-lg text-left transition-colors ${
                          rutinaSeleccionada === rutina.id
                            ? 'bg-emerald-500/20 border-2 border-emerald-500'
                            : 'bg-gray-800 border-2 border-transparent hover:border-gray-700'
                        }`}
                      >
                        <p className="font-medium text-white">{rutina.nombre}</p>
                        {rutina.descripcion && (
                          <p className="text-sm text-gray-400 line-clamp-1">{rutina.descripcion}</p>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {error && (
                  <p className="text-red-400 text-sm mb-4">{error}</p>
                )}

                <button
                  onClick={handleAsignar}
                  disabled={!rutinaSeleccionada || cargando}
                  className="w-full py-2 px-4 bg-emerald-500 text-black font-medium rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50"
                >
                  {cargando ? t.asignando : t.asignarRutina}
                </button>
              </>
            ) : (
              <>
                <div className="space-y-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      {t.nombreLabel}
                    </label>
                    <input
                      type="text"
                      value={nuevaRutina.nombre}
                      onChange={(e) => setNuevaRutina({ ...nuevaRutina, nombre: e.target.value })}
                      placeholder={t.nombrePlaceholder}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      {t.descripcionLabel}
                    </label>
                    <textarea
                      value={nuevaRutina.descripcion}
                      onChange={(e) => setNuevaRutina({ ...nuevaRutina, descripcion: e.target.value })}
                      placeholder={t.descripcionPlaceholder}
                      rows={3}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-red-400 text-sm mb-4">{error}</p>
                )}

                <button
                  onClick={handleCrear}
                  disabled={!nuevaRutina.nombre.trim() || cargando}
                  className="w-full py-2 px-4 bg-emerald-500 text-black font-medium rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50"
                >
                  {cargando ? t.creando : t.crearYAsignar}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
