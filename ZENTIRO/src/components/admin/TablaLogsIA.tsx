'use client';

/**
 * Tabla de logs de IA para el panel admin
 */

interface LogIA {
  id: string;
  id_perfil: string;
  tipo: string;
  tokens_entrada: number | null;
  tokens_salida: number | null;
  costo_usd: number | null;
  creado_en: string;
  usuario: {
    email: string;
    nombre_completo: string | null;
  } | null;
}

interface TablaLogsIAProps {
  logs: LogIA[];
}

export function TablaLogsIA({ logs }: TablaLogsIAProps) {
  const accionBadge = (tipo: string) => {
    const estilos: Record<string, string> = {
      rutina: 'bg-emerald-500/20 text-emerald-400',
      dieta: 'bg-blue-500/20 text-blue-400',
      ejercicio: 'bg-purple-500/20 text-purple-400',
      comida: 'bg-orange-500/20 text-orange-400',
    };
    return estilos[tipo] || 'bg-gray-700 text-gray-300';
  };

  const formatearTipo = (tipo: string) => {
    const nombres: Record<string, string> = {
      rutina: 'Generar Rutina',
      dieta: 'Generar Dieta',
      ejercicio: 'Modificar Ejercicio',
      comida: 'Ajustar Comida',
    };
    return nombres[tipo] || tipo;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Fecha</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Usuario</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Acción</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Tokens</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Costo</th>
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
                <p className="text-sm text-white">
                  {log.usuario?.nombre_completo || 'Usuario'}
                </p>
                <p className="text-xs text-gray-500">{log.usuario?.email}</p>
              </td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 text-xs rounded-full ${accionBadge(log.tipo)}`}>
                  {formatearTipo(log.tipo)}
                </span>
              </td>
              <td className="py-3 px-4 text-sm">
                <span className="text-gray-400">
                  {log.tokens_entrada?.toLocaleString() || 0}
                </span>
                <span className="text-gray-600"> / </span>
                <span className="text-white">
                  {log.tokens_salida?.toLocaleString() || 0}
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-white">
                ${(log.costo_usd || 0).toFixed(4)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {logs.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No hay logs de IA
        </div>
      )}
    </div>
  );
}
