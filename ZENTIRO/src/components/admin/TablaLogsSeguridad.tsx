'use client';

/**
 * Tabla de logs de seguridad para el panel admin
 */

interface LogSeguridad {
  id: string;
  usuario_id: string | null;
  tipo_evento: string;
  descripcion: string | null;
  ip: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown> | null;
  creado_en: string;
  usuario: {
    email: string;
    nombre_completo: string | null;
  } | null;
}

interface TablaLogsSeguridadProps {
  logs: LogSeguridad[];
}

export function TablaLogsSeguridad({ logs }: TablaLogsSeguridadProps) {
  const eventoBadge = (tipo: string) => {
    if (tipo.includes('login_exitoso') || tipo.includes('registro')) {
      return 'bg-green-500/20 text-green-400';
    }
    if (tipo.includes('fallido') || tipo.includes('bloqueado') || tipo.includes('error')) {
      return 'bg-red-500/20 text-red-400';
    }
    if (tipo.includes('cambio') || tipo.includes('actualiz')) {
      return 'bg-yellow-500/20 text-yellow-400';
    }
    return 'bg-gray-700 text-gray-300';
  };

  const formatearEvento = (tipo: string) => {
    const nombres: Record<string, string> = {
      login_exitoso: 'Login exitoso',
      login_fallido: 'Login fallido',
      registro: 'Registro',
      logout: 'Logout',
      cambio_contrasena: 'Cambio contraseña',
      recuperacion_solicitada: 'Recuperación solicitada',
      usuario_bloqueado: 'Usuario bloqueado',
      usuario_desbloqueado: 'Usuario desbloqueado',
      cambio_rol: 'Cambio de rol',
      ajuste_creditos_admin: 'Ajuste de créditos',
      suscripcion_creada: 'Suscripción creada',
      suscripcion_cancelada: 'Suscripción cancelada',
      pago_exitoso: 'Pago exitoso',
      pago_fallido: 'Pago fallido',
    };
    return nombres[tipo] || tipo.replace(/_/g, ' ');
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Fecha</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Usuario</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Evento</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Descripción</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">IP</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-gray-800/50">
              <td className="py-3 px-4 text-sm text-gray-400">
                {new Date(log.creado_en).toLocaleString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </td>
              <td className="py-3 px-4">
                {log.usuario ? (
                  <>
                    <p className="text-sm text-white">
                      {log.usuario.nombre_completo || 'Usuario'}
                    </p>
                    <p className="text-xs text-gray-500">{log.usuario.email}</p>
                  </>
                ) : (
                  <span className="text-sm text-gray-500">Sistema</span>
                )}
              </td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 text-xs rounded-full ${eventoBadge(log.tipo_evento)}`}>
                  {formatearEvento(log.tipo_evento)}
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-gray-300 max-w-xs truncate">
                {log.descripcion || '-'}
              </td>
              <td className="py-3 px-4 text-sm text-gray-500 font-mono">
                {log.ip || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {logs.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No hay logs de seguridad
        </div>
      )}
    </div>
  );
}
