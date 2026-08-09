'use client';

/**
 * Tabla de usuarios para el panel admin
 */

import { useState } from 'react';
import { toggleBloqueoUsuarioAction, cambiarRolUsuarioAction } from '@/app/actions/admin';

interface Usuario {
  id: string;
  email: string;
  nombre_completo: string | null;
  avatar_url: string | null;
  rol: string;
  onboarding_completado: boolean;
  creado_en: string;
  bloqueado: boolean | null;
  creditos: Array<{
    creditos_asignados: number;
    creditos_usados: number;
  }> | null;
}

interface TablaUsuariosProps {
  usuarios: Usuario[];
  onActualizar: () => void;
}

export function TablaUsuarios({ usuarios, onActualizar }: TablaUsuariosProps) {
  const [procesando, setProcesando] = useState<string | null>(null);
  const [menuAbierto, setMenuAbierto] = useState<string | null>(null);

  const handleToggleBloqueo = async (usuarioId: string) => {
    setProcesando(usuarioId);
    await toggleBloqueoUsuarioAction(usuarioId);
    setProcesando(null);
    setMenuAbierto(null);
    onActualizar();
  };

  const handleCambiarRol = async (usuarioId: string, nuevoRol: string) => {
    setProcesando(usuarioId);
    await cambiarRolUsuarioAction(usuarioId, nuevoRol);
    setProcesando(null);
    setMenuAbierto(null);
    onActualizar();
  };

  const rolBadge = (rol: string) => {
    const estilos: Record<string, string> = {
      admin: 'bg-red-500/20 text-red-400',
      entrenador: 'bg-purple-500/20 text-purple-400',
      usuario: 'bg-gray-700 text-gray-300',
    };
    return estilos[rol] || estilos.usuario;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Usuario</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Rol</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Créditos</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Estado</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Registro</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {usuarios.map((usuario) => {
            const creditos = usuario.creditos?.[0];
            const iniciales = (usuario.nombre_completo || usuario.email)
              .split(' ')
              .map(n => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2);

            return (
              <tr key={usuario.id} className="hover:bg-gray-800/50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    {usuario.avatar_url ? (
                      <img src={usuario.avatar_url} alt="" className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300">
                        {iniciales}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-white">
                        {usuario.nombre_completo || 'Sin nombre'}
                      </p>
                      <p className="text-sm text-gray-500">{usuario.email}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${rolBadge(usuario.rol)}`}>
                    {usuario.rol}
                  </span>
                </td>
                <td className="py-3 px-4">
                  {creditos ? (
                    <span className="text-white">
                      {creditos.creditos_asignados - creditos.creditos_usados}
                      <span className="text-gray-500 text-sm"> / {creditos.creditos_asignados} total</span>
                    </span>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    {usuario.bloqueado ? (
                      <span className="px-2 py-1 text-xs bg-red-500/20 text-red-400 rounded-full">
                        Bloqueado
                      </span>
                    ) : usuario.onboarding_completado ? (
                      <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded-full">
                        Activo
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded-full">
                        Pendiente
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-400">
                  {new Date(usuario.creado_en).toLocaleDateString('es-ES')}
                </td>
                <td className="py-3 px-4 text-right relative">
                  <button
                    onClick={() => setMenuAbierto(menuAbierto === usuario.id ? null : usuario.id)}
                    className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white"
                    disabled={procesando === usuario.id}
                  >
                    {procesando === usuario.id ? (
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    )}
                  </button>

                  {/* Menú desplegable */}
                  {menuAbierto === usuario.id && (
                    <div className="absolute right-4 top-12 z-10 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1">
                      <button
                        onClick={() => handleToggleBloqueo(usuario.id)}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-700 text-white"
                      >
                        {usuario.bloqueado ? 'Desbloquear' : 'Bloquear'}
                      </button>
                      <div className="border-t border-gray-700 my-1" />
                      <p className="px-4 py-1 text-xs text-gray-500">Cambiar rol:</p>
                      {['usuario', 'entrenador', 'admin'].map((rol) => (
                        <button
                          key={rol}
                          onClick={() => handleCambiarRol(usuario.id, rol)}
                          disabled={usuario.rol === rol}
                          className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-700 ${
                            usuario.rol === rol ? 'text-gray-500' : 'text-white'
                          }`}
                        >
                          {rol.charAt(0).toUpperCase() + rol.slice(1)}
                          {usuario.rol === rol && ' (actual)'}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {usuarios.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No se encontraron usuarios
        </div>
      )}
    </div>
  );
}
