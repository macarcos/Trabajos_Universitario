'use client';

/**
 * Página de logs de seguridad del admin
 */

import { useState, useEffect, useCallback } from 'react';
import { TablaLogsSeguridad, Paginacion } from '@/components/admin';
import { obtenerLogsSeguridadAction } from '@/app/actions/admin';

export default function SeguridadPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [filtroTipo, setFiltroTipo] = useState('todos');

  const cargarLogs = useCallback(async () => {
    setCargando(true);
    const resultado = await obtenerLogsSeguridadAction({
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

  // Contar tipos de eventos en esta página
  const conteo = {
    logins: logs.filter(l => l.tipo_evento === 'login_exitoso').length,
    fallidos: logs.filter(l => l.tipo_evento === 'login_fallido').length,
    registros: logs.filter(l => l.tipo_evento === 'registro').length,
    otros: logs.filter(l => !['login_exitoso', 'login_fallido', 'registro'].includes(l.tipo_evento)).length,
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">Seguridad</h1>

        <select
          value={filtroTipo}
          onChange={(e) => {
            setFiltroTipo(e.target.value);
            setPagina(1);
          }}
          className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="todos">Todos los eventos</option>
          <option value="login_exitoso">Login exitoso</option>
          <option value="login_fallido">Login fallido</option>
          <option value="registro">Registro</option>
          <option value="cambio_contrasena">Cambio contraseña</option>
          <option value="usuario_bloqueado">Usuario bloqueado</option>
          <option value="cambio_rol">Cambio de rol</option>
        </select>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Logins exitosos</p>
          <p className="text-2xl font-bold text-green-400">{conteo.logins}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Logins fallidos</p>
          <p className="text-2xl font-bold text-red-400">{conteo.fallidos}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Registros</p>
          <p className="text-2xl font-bold text-blue-400">{conteo.registros}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-sm text-gray-400">Otros eventos</p>
          <p className="text-2xl font-bold text-purple-400">{conteo.otros}</p>
        </div>
      </div>

      {/* Alerta si hay muchos intentos fallidos */}
      {conteo.fallidos > 10 && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-medium text-red-400">Alto número de intentos fallidos</p>
              <p className="text-sm text-red-400/80">
                Se detectaron {conteo.fallidos} intentos de login fallidos en esta página. Revisa las IPs involucradas.
              </p>
            </div>
          </div>
        </div>
      )}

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
          <TablaLogsSeguridad logs={logs} />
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
