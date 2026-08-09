'use client';

/**
 * Página de gestión de usuarios del admin
 */

import { useState, useEffect, useCallback } from 'react';
import { TablaUsuarios, Paginacion } from '@/components/admin';
import { obtenerUsuariosAction } from '@/app/actions/admin';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');

  const cargarUsuarios = useCallback(async () => {
    setCargando(true);
    const resultado = await obtenerUsuariosAction({
      pagina,
      limite: 20,
      busqueda: busqueda || undefined,
      rol: filtroRol,
    });

    if (!resultado.error) {
      setUsuarios(resultado.usuarios);
      setTotalPaginas(resultado.paginas ?? 1);
    }
    setCargando(false);
  }, [pagina, busqueda, filtroRol]);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    setPagina(1);
    cargarUsuarios();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">Usuarios</h1>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleBuscar} className="flex gap-2">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar email o nombre..."
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-500 text-black font-medium rounded-lg hover:bg-emerald-600"
            >
              Buscar
            </button>
          </form>

          <select
            value={filtroRol}
            onChange={(e) => {
              setFiltroRol(e.target.value);
              setPagina(1);
            }}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="todos">Todos los roles</option>
            <option value="usuario">Usuarios</option>
            <option value="entrenador">Entrenadores</option>
            <option value="admin">Admins</option>
          </select>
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
          <TablaUsuarios usuarios={usuarios} onActualizar={cargarUsuarios} />
        )}
      </div>

      {/* Paginación */}
      <Paginacion
        paginaActual={pagina}
        totalPaginas={totalPaginas}
        onCambiarPagina={setPagina}
      />
    </div>
  );
}
