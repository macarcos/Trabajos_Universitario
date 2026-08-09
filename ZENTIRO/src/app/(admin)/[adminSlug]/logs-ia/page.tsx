'use client';

/**
 * Página de logs de IA del admin
 */

import { useState, useEffect, useCallback } from 'react';
import { TablaLogsIA, Paginacion } from '@/components/admin';
import { obtenerLogsIAAction } from '@/app/actions/admin';

export default function LogsIAPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [filtroTipo, setFiltroTipo] = useState('todos');

  const cargarLogs = useCallback(async () => {
    setCargando(true);
    const resultado = await obtenerLogsIAAction({
      pagina,
      limite: 50,
      tipo: filtroTipo,
    });

    if (!resultado.error) {
      setLogs(resultado.logs);
      setTotalPaginas(resultado.paginas ?? 1);
    }
    setCargando(false);
  }, [pagina, filtroTipo]);

  useEffect(() => {
    cargarLogs();
  }, [cargarLogs]);

  // Calcular resumen
  // eventos_ia no guarda éxito/error (no existe esa columna) - no hay
  // "exitosos" que mostrar acá.
  const resumen = {
    total: logs.length,
    // costo_usd ya viene en dólares, no en centavos: nada de /100 acá.
    costoTotal: logs.reduce((sum, l) => sum + (l.costo_usd || 0), 0),
    tokensTotal: logs.reduce((sum, l) => sum + (l.tokens_entrada || 0) + (l.tokens_salida || 0), 0),
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">Logs de IA</h1>

        <select
          value={filtroTipo}
          onChange={(e) => {
            setFiltroTipo(e.target.value);
            setPagina(1);
          }}
          className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="todos">Todas las acciones</option>
          <option value="rutina">Generar Rutina</option>
          <option value="dieta">Generar Dieta</option>
          <option value="ejercicio">Modificar Ejercicio</option>
          <option value="comida">Ajustar Comida</option>
        </select>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">En esta página</p>
          <p className="text-2xl font-bold text-white">{resumen.total}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Costo</p>
          <p className="text-2xl font-bold text-orange-400">${resumen.costoTotal.toFixed(4)}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Tokens</p>
          <p className="text-2xl font-bold text-purple-400">{(resumen.tokensTotal / 1000).toFixed(1)}K</p>
        </div>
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
          <TablaLogsIA logs={logs} />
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
