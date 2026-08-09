/**
 * Dashboard principal del panel de administración
 * Muestra KPIs y estadísticas generales
 */

import { createServiceClient } from '@/lib/supabase/server';
import { TarjetaKPI } from '@/components/admin';

export const dynamic = 'force-dynamic';

// Tipos para las consultas
type CreditosRow = { creditos_usados: number; tokens_reales_usados: number };
type EventoIARow = { costo_usd: number; tokens_entrada: number; tokens_salida: number };
type LogSeguridadRow = { evento: string };

async function obtenerEstadisticas() {
  const supabase = await createServiceClient();

  const [
    { count: totalUsuarios },
    { count: usuariosActivos },
    { count: entrenadores },
    { count: suscripcionesActivas },
    { data: creditosData },
    { data: eventosIAData },
    { data: logsSeguridadHoy },
  ] = await Promise.all([
    supabase.from('perfiles').select('*', { count: 'exact', head: true }),
    supabase.from('perfiles').select('*', { count: 'exact', head: true }).eq('onboarding_completado', true),
    supabase.from('perfiles').select('*', { count: 'exact', head: true }).eq('rol', 'entrenador'),
    supabase.from('suscripciones').select('*', { count: 'exact', head: true }).eq('estado', 'activa'),
    supabase.from('creditos_ciclo').select('creditos_usados, tokens_reales_usados'),
    supabase.from('eventos_ia').select('costo_usd, tokens_entrada, tokens_salida').gte('creado_en', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
    supabase.from('logs_seguridad').select('evento').gte('creado_en', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
  ]);

  const creditos = (creditosData || []) as CreditosRow[];
  const eventosIA = (eventosIAData || []) as EventoIARow[];
  const logsSeguridad = (logsSeguridadHoy || []) as LogSeguridadRow[];

  const totalCreditosUsados = creditos.reduce((sum, c) => sum + (c.creditos_usados || 0), 0);

  const tokensEntrada = eventosIA.reduce((sum, l) => sum + (l.tokens_entrada || 0), 0);
  const tokensSalida = eventosIA.reduce((sum, l) => sum + (l.tokens_salida || 0), 0);
  // eventos_ia.costo_usd ya viene en dólares, no en centavos: nada de /100 acá.
  const costoIAMes = eventosIA.reduce((sum, l) => sum + (l.costo_usd || 0), 0);

  const loginsHoy = logsSeguridad.filter(l => l.evento === 'login_exitoso').length;
  const loginsFallidosHoy = logsSeguridad.filter(l => l.evento === 'login_fallido').length;

  return {
    usuarios: {
      total: totalUsuarios || 0,
      activos: usuariosActivos || 0,
      entrenadores: entrenadores || 0,
    },
    suscripciones: {
      activas: suscripcionesActivas || 0,
    },
    creditos: {
      totalUsados: totalCreditosUsados,
      gastoRealUsd: costoIAMes,
    },
    ia: {
      tokensEntrada,
      tokensSalida,
      costoMesUsd: costoIAMes,
      llamadasMes: eventosIA.length,
    },
    seguridad: {
      loginsHoy,
      loginsFallidosHoy,
    },
  };
}

export default async function AdminDashboardPage() {
  const stats = await obtenerEstadisticas();

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-8">Dashboard</h1>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <TarjetaKPI
          titulo="Total Usuarios"
          valor={stats.usuarios.total.toLocaleString()}
          subtitulo={`${stats.usuarios.activos} activos, ${stats.usuarios.entrenadores} entrenadores`}
          color="blue"
          icono={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />

        <TarjetaKPI
          titulo="Suscripciones Activas"
          valor={stats.suscripciones.activas.toLocaleString()}
          subtitulo="Planes de pago activos"
          color="emerald"
          icono={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          }
        />

        <TarjetaKPI
          titulo="Llamadas IA (30d)"
          valor={stats.ia.llamadasMes.toLocaleString()}
          color="purple"
          icono={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
        />

        <TarjetaKPI
          titulo="Costo IA (30d)"
          valor={`$${stats.ia.costoMesUsd.toFixed(2)}`}
          subtitulo={`${((stats.ia.tokensEntrada + stats.ia.tokensSalida) / 1000).toFixed(1)}K tokens`}
          color="orange"
          icono={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Segunda fila de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <TarjetaKPI
          titulo="Créditos Usados Total"
          valor={stats.creditos.totalUsados.toLocaleString()}
          subtitulo={`$${stats.creditos.gastoRealUsd.toFixed(2)} gasto real`}
          color="purple"
          icono={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
        />

        <TarjetaKPI
          titulo="Logins Hoy"
          valor={stats.seguridad.loginsHoy.toLocaleString()}
          subtitulo={`${stats.seguridad.loginsFallidosHoy} intentos fallidos`}
          color={stats.seguridad.loginsFallidosHoy > 10 ? 'red' : 'emerald'}
          icono={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
          }
        />

        <TarjetaKPI
          titulo="Tokens Procesados (30d)"
          valor={`${((stats.ia.tokensEntrada + stats.ia.tokensSalida) / 1000).toFixed(0)}K`}
          subtitulo={`${(stats.ia.tokensEntrada / 1000).toFixed(0)}K entrada / ${(stats.ia.tokensSalida / 1000).toFixed(0)}K salida`}
          color="blue"
          icono={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
          }
        />
      </div>

      {/* Alertas del sistema */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Alertas del Sistema
        </h2>
        <div className="space-y-3">
          {stats.seguridad.loginsFallidosHoy > 20 && (
            <div className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <span className="text-yellow-400 text-sm">
                Alto número de intentos de login fallidos hoy ({stats.seguridad.loginsFallidosHoy}). Posible ataque de fuerza bruta.
              </span>
            </div>
          )}
          {stats.seguridad.loginsFallidosHoy <= 20 && (
            <div className="flex items-start gap-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
              <span className="text-emerald-400 text-sm">
                Todo funcionando correctamente. Sin alertas activas.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
