'use client';

/**
 * Estado de la suscripción actual
 */

import { useState } from 'react';
import {
  cancelarMiSuscripcionAction,
  pausarMiSuscripcionAction,
  reanudarMiSuscripcionAction,
} from '@/app/actions/pagos';
import { useIdioma } from '@/contexts/IdiomaContext';

interface SuscripcionActiva {
  id: string;
  plan: string;
  planNombre: string;
  estado: string;
  esAnual: boolean;
  fechaInicio: string;
  fechaProximaRecarga: string;
  fechaFin: string | null;
  creditos: {
    disponibles: number;
    totales: number;
    usados: number;
    porcentaje: number;
  };
  urlPortal: string | null;
}

interface EstadoSuscripcionProps {
  suscripcion: SuscripcionActiva | null;
  onActualizar?: () => void;
}

export function EstadoSuscripcion({
  suscripcion,
  onActualizar,
}: EstadoSuscripcionProps) {
  const { idioma } = useIdioma();
  const [cargando, setCargando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mostrarConfirmar, setMostrarConfirmar] = useState<'cancelar' | 'pausar' | null>(null);

  const textos = {
    es: {
      titulo: 'Tu suscripción',
      plan: 'Plan',
      estado: 'Estado',
      creditos: 'Créditos',
      usados: 'usados de',
      proximaRecarga: 'Próxima recarga',
      facturacion: 'Facturación',
      mensual: 'Mensual',
      anual: 'Anual',
      activa: 'Activa',
      pausada: 'Pausada',
      pendiente: 'Pendiente',
      cancelada: 'Cancelada',
      gestionarPago: 'Gestionar método de pago',
      pausar: 'Pausar suscripción',
      reanudar: 'Reanudar suscripción',
      cancelar: 'Cancelar suscripción',
      confirmarCancelar: '¿Estás seguro de que quieres cancelar tu suscripción?',
      confirmarPausar: '¿Estás seguro de que quieres pausar tu suscripción?',
      si: 'Sí, confirmar',
      no: 'No, volver',
      sinSuscripcion: 'No tienes una suscripción activa',
    },
    en: {
      titulo: 'Your subscription',
      plan: 'Plan',
      estado: 'Status',
      creditos: 'Credits',
      usados: 'used of',
      proximaRecarga: 'Next renewal',
      facturacion: 'Billing',
      mensual: 'Monthly',
      anual: 'Annual',
      activa: 'Active',
      pausada: 'Paused',
      pendiente: 'Pending',
      cancelada: 'Cancelled',
      gestionarPago: 'Manage payment method',
      pausar: 'Pause subscription',
      reanudar: 'Resume subscription',
      cancelar: 'Cancel subscription',
      confirmarCancelar: 'Are you sure you want to cancel your subscription?',
      confirmarPausar: 'Are you sure you want to pause your subscription?',
      si: 'Yes, confirm',
      no: 'No, go back',
      sinSuscripcion: 'You don\'t have an active subscription',
    },
  };

  const t = textos[idioma];

  if (!suscripcion) {
    return (
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <p className="text-gray-400 text-center">
          {t.sinSuscripcion}
        </p>
      </div>
    );
  }

  const estadoColor = {
    activa: 'bg-green-500/20 text-green-400',
    pausada: 'bg-yellow-500/20 text-yellow-400',
    pendiente: 'bg-orange-500/20 text-orange-400',
    cancelada: 'bg-red-500/20 text-red-400',
  };

  const estadoTexto = {
    activa: t.activa,
    pausada: t.pausada,
    pendiente: t.pendiente,
    cancelada: t.cancelada,
  };

  async function handleAccion(accion: 'cancelar' | 'pausar' | 'reanudar') {
    setCargando(accion);
    setError(null);

    try {
      let resultado;
      if (accion === 'cancelar') {
        resultado = await cancelarMiSuscripcionAction();
      } else if (accion === 'pausar') {
        resultado = await pausarMiSuscripcionAction();
      } else {
        resultado = await reanudarMiSuscripcionAction();
      }

      if (resultado.exito) {
        setMostrarConfirmar(null);
        onActualizar?.();
      } else {
        setError(resultado.error || 'Error desconocido');
      }
    } catch {
      setError(idioma === 'es' ? 'Error al procesar' : 'Processing error');
    } finally {
      setCargando(null);
    }
  }

  function formatearFecha(fecha: string) {
    return new Date(fecha).toLocaleDateString(idioma === 'es' ? 'es-ES' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <h3 className="text-lg font-semibold text-white mb-4">
        {t.titulo}
      </h3>

      {/* Información del plan */}
      <div className="space-y-4">
        {/* Plan y estado */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">{t.plan}</p>
            <p className="text-lg font-semibold text-white">
              {suscripcion.planNombre}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              estadoColor[suscripcion.estado as keyof typeof estadoColor] || estadoColor.activa
            }`}
          >
            {estadoTexto[suscripcion.estado as keyof typeof estadoTexto] || suscripcion.estado}
          </span>
        </div>

        {/* Créditos */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-400">{t.creditos}</span>
            <span className="text-white font-medium">
              {suscripcion.creditos.usados} {t.usados} {suscripcion.creditos.totales}
            </span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(suscripcion.creditos.porcentaje, 100)}%` }}
            />
          </div>
        </div>

        {/* Próxima recarga */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">
            {t.proximaRecarga}
          </span>
          <span className="text-sm text-white">
            {formatearFecha(suscripcion.fechaProximaRecarga)}
          </span>
        </div>

        {/* Tipo de facturación */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">
            {t.facturacion}
          </span>
          <span className="text-sm text-white">
            {suscripcion.esAnual ? t.anual : t.mensual}
          </span>
        </div>
      </div>

      {/* Acciones */}
      {suscripcion.plan !== 'gratis' && suscripcion.estado !== 'cancelada' && (
        <div className="mt-6 pt-4 border-t border-gray-800 space-y-3">
          {/* Portal del cliente */}
          {suscripcion.urlPortal && (
            <a
              href={suscripcion.urlPortal}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-2 px-4 rounded-lg text-center text-sm font-medium bg-gray-800 text-white hover:bg-gray-700 transition-colors"
            >
              {t.gestionarPago}
            </a>
          )}

          {/* Pausar/Reanudar */}
          {suscripcion.estado === 'activa' ? (
            <button
              onClick={() => setMostrarConfirmar('pausar')}
              className="w-full py-2 px-4 rounded-lg text-sm font-medium text-yellow-400 bg-yellow-500/10 hover:bg-yellow-500/20 transition-colors"
            >
              {t.pausar}
            </button>
          ) : suscripcion.estado === 'pausada' ? (
            <button
              onClick={() => handleAccion('reanudar')}
              disabled={cargando === 'reanudar'}
              className="w-full py-2 px-4 rounded-lg text-sm font-medium text-green-400 bg-green-500/10 hover:bg-green-500/20 transition-colors disabled:opacity-50"
            >
              {cargando === 'reanudar' ? '...' : t.reanudar}
            </button>
          ) : null}

          {/* Cancelar */}
          {suscripcion.estado !== 'cancelada' && (
            <button
              onClick={() => setMostrarConfirmar('cancelar')}
              className="w-full py-2 px-4 rounded-lg text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors"
            >
              {t.cancelar}
            </button>
          )}
        </div>
      )}

      {/* Modal de confirmación */}
      {mostrarConfirmar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-xl p-6 max-w-sm w-full border border-gray-800">
            <p className="text-white mb-6 text-center">
              {mostrarConfirmar === 'cancelar' ? t.confirmarCancelar : t.confirmarPausar}
            </p>

            {error && (
              <p className="text-red-400 text-sm mb-4 text-center">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setMostrarConfirmar(null);
                  setError(null);
                }}
                className="flex-1 py-2 px-4 rounded-lg text-sm font-medium bg-gray-800 text-white hover:bg-gray-700 transition-colors"
              >
                {t.no}
              </button>
              <button
                onClick={() => handleAccion(mostrarConfirmar)}
                disabled={!!cargando}
                className="flex-1 py-2 px-4 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {cargando ? '...' : t.si}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
