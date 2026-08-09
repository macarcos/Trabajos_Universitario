'use client';

/**
 * Hook para usar los servicios de IA desde el cliente
 */

import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import type { ObjetivoTipo, NivelTipo, GrupoMuscular } from '@/types/database.types';
import type { RutinaGenerada, DietaGenerada, EjercicioAlternativo, ComidaAjustada } from '@/lib/ai';

interface EstadoIA<T> {
  cargando: boolean;
  datos: T | null;
  error: string | null;
  creditosUsados: number | null;
}

interface ParamsRutina {
  objetivo: ObjetivoTipo;
  nivel: NivelTipo;
  diasPorSemana: number;
  cantidadEjercicios?: number;
  gruposMusculares?: GrupoMuscular[];
  restricciones?: string;
  equipamientoDisponible?: string[];
  idioma?: 'es' | 'en';
}

interface ParamsDieta {
  objetivo: ObjetivoTipo;
  pesoKg: number;
  alturaKg: number;
  edad: number;
  genero: 'masculino' | 'femenino' | 'otro';
  nivelActividad: 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muy_activo';
  restricciones?: string[];
  preferencias?: string;
  comidasPorDia?: number;
  idioma?: 'es' | 'en';
}

interface ParamsModificarEjercicio {
  ejercicioActual: string;
  grupoMuscular: GrupoMuscular;
  nivel: NivelTipo;
  razon?: string;
  equipamientoDisponible?: string[];
}

interface ParamsAjustarComida {
  comidaActual: {
    nombre: string;
    ingredientes: Array<{ nombre: string; cantidad: number; unidad: string }>;
    calorias: number;
  };
  razon: string;
  objetivo: ObjetivoTipo;
  restricciones?: string[];
}

/**
 * Hook para generar rutinas con IA
 */
export function useGenerarRutina() {
  const { refrescarCreditos } = useAuth();
  const [estado, setEstado] = useState<EstadoIA<{ rutina: RutinaGenerada; rutinaId: string }>>({
    cargando: false,
    datos: null,
    error: null,
    creditosUsados: null,
  });

  const generar = useCallback(async (params: ParamsRutina) => {
    setEstado({ cargando: true, datos: null, error: null, creditosUsados: null });

    try {
      const response = await fetch('/api/ai/generar-rutina', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();

      if (!response.ok) {
        setEstado({
          cargando: false,
          datos: null,
          error: data.error || 'Error al generar rutina',
          creditosUsados: null,
        });
        return { exito: false as const, error: data.error };
      }

      setEstado({
        cargando: false,
        datos: { rutina: data.rutina, rutinaId: data.rutinaId },
        error: null,
        creditosUsados: data.creditosUsados,
      });

      // Refrescar créditos en el contexto
      refrescarCreditos();

      return {
        exito: true as const,
        datos: { rutina: data.rutina, rutinaId: data.rutinaId },
        creditosRestantes: data.creditosRestantes,
      };

    } catch {
      const mensaje = 'Error de conexión. Intenta de nuevo.';
      setEstado({ cargando: false, datos: null, error: mensaje, creditosUsados: null });
      return { exito: false as const, error: mensaje };
    }
  }, [refrescarCreditos]);

  const limpiar = useCallback(() => {
    setEstado({ cargando: false, datos: null, error: null, creditosUsados: null });
  }, []);

  return { ...estado, generar, limpiar };
}

/**
 * Hook para generar dietas con IA
 */
export function useGenerarDieta() {
  const { refrescarCreditos } = useAuth();
  const [estado, setEstado] = useState<EstadoIA<{ dieta: DietaGenerada; dietaId: string }>>({
    cargando: false,
    datos: null,
    error: null,
    creditosUsados: null,
  });

  const generar = useCallback(async (params: ParamsDieta) => {
    setEstado({ cargando: true, datos: null, error: null, creditosUsados: null });

    try {
      const response = await fetch('/api/ai/generar-dieta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();

      if (!response.ok) {
        setEstado({
          cargando: false,
          datos: null,
          error: data.error || 'Error al generar dieta',
          creditosUsados: null,
        });
        return { exito: false as const, error: data.error };
      }

      setEstado({
        cargando: false,
        datos: { dieta: data.dieta, dietaId: data.dietaId },
        error: null,
        creditosUsados: data.creditosUsados,
      });

      refrescarCreditos();

      return {
        exito: true as const,
        datos: { dieta: data.dieta, dietaId: data.dietaId },
        creditosRestantes: data.creditosRestantes,
      };

    } catch {
      const mensaje = 'Error de conexión. Intenta de nuevo.';
      setEstado({ cargando: false, datos: null, error: mensaje, creditosUsados: null });
      return { exito: false as const, error: mensaje };
    }
  }, [refrescarCreditos]);

  const limpiar = useCallback(() => {
    setEstado({ cargando: false, datos: null, error: null, creditosUsados: null });
  }, []);

  return { ...estado, generar, limpiar };
}

/**
 * Hook para modificar ejercicios con IA
 */
export function useModificarEjercicio() {
  const { refrescarCreditos } = useAuth();
  const [estado, setEstado] = useState<EstadoIA<EjercicioAlternativo>>({
    cargando: false,
    datos: null,
    error: null,
    creditosUsados: null,
  });

  const modificar = useCallback(async (params: ParamsModificarEjercicio) => {
    setEstado({ cargando: true, datos: null, error: null, creditosUsados: null });

    try {
      const response = await fetch('/api/ai/modificar-ejercicio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();

      if (!response.ok) {
        setEstado({
          cargando: false,
          datos: null,
          error: data.error || 'Error al modificar ejercicio',
          creditosUsados: null,
        });
        return { exito: false as const, error: data.error };
      }

      setEstado({
        cargando: false,
        datos: data.ejercicioAlternativo,
        error: null,
        creditosUsados: data.creditosUsados,
      });

      refrescarCreditos();

      return {
        exito: true as const,
        datos: data.ejercicioAlternativo,
        creditosRestantes: data.creditosRestantes,
      };

    } catch {
      const mensaje = 'Error de conexión. Intenta de nuevo.';
      setEstado({ cargando: false, datos: null, error: mensaje, creditosUsados: null });
      return { exito: false as const, error: mensaje };
    }
  }, [refrescarCreditos]);

  const limpiar = useCallback(() => {
    setEstado({ cargando: false, datos: null, error: null, creditosUsados: null });
  }, []);

  return { ...estado, modificar, limpiar };
}

/**
 * Hook para ajustar comidas con IA
 */
export function useAjustarComida() {
  const { refrescarCreditos } = useAuth();
  const [estado, setEstado] = useState<EstadoIA<ComidaAjustada>>({
    cargando: false,
    datos: null,
    error: null,
    creditosUsados: null,
  });

  const ajustar = useCallback(async (params: ParamsAjustarComida) => {
    setEstado({ cargando: true, datos: null, error: null, creditosUsados: null });

    try {
      const response = await fetch('/api/ai/ajustar-comida', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();

      if (!response.ok) {
        setEstado({
          cargando: false,
          datos: null,
          error: data.error || 'Error al ajustar comida',
          creditosUsados: null,
        });
        return { exito: false as const, error: data.error };
      }

      setEstado({
        cargando: false,
        datos: data.comidaAjustada,
        error: null,
        creditosUsados: data.creditosUsados,
      });

      refrescarCreditos();

      return {
        exito: true as const,
        datos: data.comidaAjustada,
        creditosRestantes: data.creditosRestantes,
      };

    } catch {
      const mensaje = 'Error de conexión. Intenta de nuevo.';
      setEstado({ cargando: false, datos: null, error: mensaje, creditosUsados: null });
      return { exito: false as const, error: mensaje };
    }
  }, [refrescarCreditos]);

  const limpiar = useCallback(() => {
    setEstado({ cargando: false, datos: null, error: null, creditosUsados: null });
  }, []);

  return { ...estado, ajustar, limpiar };
}
