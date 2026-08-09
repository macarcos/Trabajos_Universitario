'use client';

/**
 * Página de gestión de suscripciones del admin
 */

import { useState, useEffect, useCallback } from 'react';
import { Paginacion } from '@/components/admin';
import { obtenerSuscripcionesAction } from '@/app/actions/admin';

interface Suscripcion {
  id: string;
  id_perfil: string;
  id_plan: number;
  estado: string;
  fecha_inicio: string;
  fecha_fin: string | null;
  creado_en: string;
  usuario: {
    email: string;
    nombre_completo: string | null;
  } | null;
  plan: {
    nombre: string;
    precio_mensual: number;
  } | null;
}

export default function SuscripcionesPage() {
  const [suscripciones, setSuscripciones] = useState<Suscripcion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [filtroEstado, setFiltroEstado] = useState('todos');

  const cargarSuscripciones = useCallback(async () => {
    setCargando(true);
    const resultado = await obtenerSuscripcionesAction({
      pagina,
      limite: 20,
      estado: filtroEstado,
    });

    if (!resultado.error) {
      setSuscripciones(resultado.suscripciones as Suscripcion[]);
      setTotalPaginas(resultado.paginas ?? 1);
    }
    setCargando(false);
  }, [pagina, filtroEstado]);

  useEffect(() => {
    cargarSuscripciones();
  }, [cargarSuscripciones]);

  const estadoBadge = (estado: string) => {
    const estilos: Record<string, string> = {
      activa: 'bg-green-500/20 text-green-400',
      cancelada: 'bg-red-500/20 text-red-400',
      pausada: 'bg-yellow-500/20 text-yellow-400',
      vencida: 'bg-gray-700 text-gray-400',
      periodo_prueba: 'bg-blue-500/20 text-blue-400',
    };
    return estilos[estado] || estilos.vencida;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">Suscripciones</h1>

        <select
          value={filtroEstado}
          onChange={(e) => {
            setFiltroEstado(e.target.value);
            setPagina(1);
          }}
          className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="todos">Todos los estados</option>
          <option value="activa">Activas</option>
          <option value="cancelada">Canceladas</option>
          <option value="pausada">Pausadas</option>
          <option value="vencida">Vencidas</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        {cargando ? (
          <div className="flex items-center justify-center py-12">
            <svg className="w-8 h-8 animate-spin text-emerald-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Usuario</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Plan</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Estado</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Periodo</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Creada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {suscripciones.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-800/50">
                    <td className="py-3 px-4">
                      <p className="text-sm text-white">
                        {sub.usuario?.nombre_completo || 'Sin nombre'}
                      </p>
                      <p className="text-xs text-gray-500">{sub.usuario?.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-white">{sub.plan?.nombre || 'Sin plan'}</p>
                      {sub.plan?.precio_mensual && (
                        <p className="text-xs text-gray-500">${sub.plan.precio_mensual}/mes</p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${estadoBadge(sub.estado)}`}>
                        {sub.estado}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-400">
                      {sub.fecha_fin ? (
                        <>
                          <p>Hasta: {new Date(sub.fecha_fin).toLocaleDateString('es-ES')}</p>
                        </>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {new Date(sub.creado_en).toLocaleDateString('es-ES')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {suscripciones.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No se encontraron suscripciones
              </div>
            )}
          </div>
        )}
      </div>

      <Paginacion
        paginaActual={pagina}
        totalPaginas={totalPaginas}
        onCambiarPagina={setPagina}
      />
    </div>
  );
}
