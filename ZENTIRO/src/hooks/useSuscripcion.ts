'use client';

/**
 * Hook para gestionar suscripciones desde el cliente
 */

import { useState, useEffect, useCallback } from 'react';
import {
  obtenerMiSuscripcionAction,
  crearCheckoutAction,
  cancelarMiSuscripcionAction,
  pausarMiSuscripcionAction,
  reanudarMiSuscripcionAction,
} from '@/app/actions/pagos';
import type { PlanTipo } from '@/types/database.types';

interface SuscripcionActiva {
  id: string;
  plan: PlanTipo;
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

export function useSuscripcion() {
  const [suscripcion, setSuscripcion] = useState<SuscripcionActiva | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);

    try {
      const { suscripcion } = await obtenerMiSuscripcionAction();
      setSuscripcion(suscripcion);
    } catch {
      setError('Error al cargar suscripción');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return {
    suscripcion,
    cargando,
    error,
    recargar: cargar,
  };
}

export function useCheckout() {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const crearCheckout = useCallback(async (
    plan: Exclude<PlanTipo, 'gratis'>,
    esAnual: boolean = false
  ) => {
    setCargando(true);
    setError(null);

    try {
      const resultado = await crearCheckoutAction(plan, esAnual);

      if (resultado.exito && 'url' in resultado) {
        window.location.href = resultado.url;
        return { exito: true };
      } else if (!resultado.exito && 'error' in resultado) {
        setError(resultado.error);
        return { exito: false, error: resultado.error };
      }

      return { exito: false, error: 'Error desconocido' };
    } catch {
      const errorMsg = 'Error al crear checkout';
      setError(errorMsg);
      return { exito: false, error: errorMsg };
    } finally {
      setCargando(false);
    }
  }, []);

  return {
    crearCheckout,
    cargando,
    error,
  };
}

export function useGestionSuscripcion() {
  const [cargando, setCargando] = useState<'cancelar' | 'pausar' | 'reanudar' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cancelar = useCallback(async () => {
    setCargando('cancelar');
    setError(null);

    try {
      const resultado = await cancelarMiSuscripcionAction();

      if (!resultado.exito) {
        setError(resultado.error || 'Error al cancelar');
      }

      return resultado;
    } catch {
      setError('Error al cancelar');
      return { exito: false, error: 'Error al cancelar' };
    } finally {
      setCargando(null);
    }
  }, []);

  const pausar = useCallback(async () => {
    setCargando('pausar');
    setError(null);

    try {
      const resultado = await pausarMiSuscripcionAction();

      if (!resultado.exito) {
        setError(resultado.error || 'Error al pausar');
      }

      return resultado;
    } catch {
      setError('Error al pausar');
      return { exito: false, error: 'Error al pausar' };
    } finally {
      setCargando(null);
    }
  }, []);

  const reanudar = useCallback(async () => {
    setCargando('reanudar');
    setError(null);

    try {
      const resultado = await reanudarMiSuscripcionAction();

      if (!resultado.exito) {
        setError(resultado.error || 'Error al reanudar');
      }

      return resultado;
    } catch {
      setError('Error al reanudar');
      return { exito: false, error: 'Error al reanudar' };
    } finally {
      setCargando(null);
    }
  }, []);

  return {
    cancelar,
    pausar,
    reanudar,
    cargando,
    error,
  };
}
