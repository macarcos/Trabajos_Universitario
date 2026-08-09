'use client';

/**
 * Tarjeta de plan de suscripción
 */

import { useState } from 'react';
import { PLANES_INFO, type PlanCatalogo } from '@/lib/pagos/config';
import { crearCheckoutAction } from '@/app/actions/pagos';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { PlanTipo } from '@/types/database.types';

interface TarjetaPlanProps {
  plan: PlanTipo;
  planDb: PlanCatalogo;
  planActual?: PlanTipo;
  esAnual: boolean;
  esEntrenador?: boolean;
  aceptaTerminos: boolean;
}

export function TarjetaPlan({ plan, planDb, planActual, esAnual, esEntrenador = false, aceptaTerminos }: TarjetaPlanProps) {
  const { idioma } = useIdioma();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const info = PLANES_INFO[plan];
  const precio = esAnual ? (planDb.precio_anual ?? 0) : planDb.precio_mensual;
  const esPlanActual = plan === planActual;
  const esGratis = plan === 'gratis';

  // Características que sí tienen columna real en "planes": créditos, anuncios
  // y (si aplica) límite de estudiantes. Nunca se hardcodean estos números.
  const creditosTexto = idioma === 'es'
    ? `${planDb.creditos_mensuales} créditos/mes`
    : `${planDb.creditos_mensuales} credits/month`;
  // Misma cifra que arriba, con la aclaración "IA" — solo para tarjetas de
  // entrenador, según el copy pedido ("250 créditos IA/mes").
  const creditosTextoEntrenador = idioma === 'es'
    ? `${planDb.creditos_mensuales} créditos IA/mes`
    : `${planDb.creditos_mensuales} AI credits/month`;
  const anunciosTexto = planDb.muestra_anuncios
    ? (idioma === 'es' ? 'Anuncios incluidos' : 'Ads included')
    : (idioma === 'es' ? 'Sin anuncios' : 'No ads');
  const estudiantesTexto = planDb.max_estudiantes
    ? (idioma === 'es' ? `Hasta ${planDb.max_estudiantes} estudiantes gratis` : `Up to ${planDb.max_estudiantes} students free`)
    : null;
  // Versión destacada (sin "gratis", va en un bloque propio arriba, no como bullet)
  const estudiantesDestacado = planDb.max_estudiantes
    ? (idioma === 'es' ? `Hasta ${planDb.max_estudiantes} estudiantes` : `Up to ${planDb.max_estudiantes} students`)
    : null;
  const panelGestionTexto = idioma === 'es' ? 'Panel de gestión de clientes' : 'Client management panel';
  const chatEstudiantesTexto = idioma === 'es' ? 'Chat con estudiantes' : 'Chat with students';

  // Las tarjetas de entrenador tienen un orden de viñetas fijo y distinto
  // (créditos, panel, chat, anuncios, y features extra como "Soporte
  // prioritario" al final) con la capacidad de estudiantes destacada aparte
  // en vez de como viñeta más. Las de usuario mantienen el orden de siempre.
  const caracteristicas = esEntrenador
    ? [creditosTextoEntrenador, panelGestionTexto, chatEstudiantesTexto, anunciosTexto, ...info.caracteristicasExtra[idioma]]
    : [creditosTexto, anunciosTexto, ...(estudiantesTexto ? [estudiantesTexto] : []), ...info.caracteristicasExtra[idioma]];

  const textos = {
    es: {
      actual: 'Plan actual',
      seleccionar: 'Seleccionar',
      alMes: '/mes',
      alAno: '/año',
      ahorro: 'Ahorra 2 meses',
    },
    en: {
      actual: 'Current plan',
      seleccionar: 'Select',
      alMes: '/month',
      alAno: '/year',
      ahorro: 'Save 2 months',
    },
  };

  const t = textos[idioma];

  async function handleSeleccionar() {
    if (esGratis || esPlanActual || !aceptaTerminos) return;

    setCargando(true);
    setError(null);

    try {
      const resultado = await crearCheckoutAction(
        plan as Exclude<PlanTipo, 'gratis'>,
        esAnual
      );

      if (resultado.exito && 'url' in resultado) {
        window.location.href = resultado.url;
      } else if (!resultado.exito && 'error' in resultado) {
        setError(resultado.error);
      }
    } catch {
      setError(idioma === 'es' ? 'Error al procesar' : 'Processing error');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div
      className={`
        relative rounded-xl p-5 border transition-all h-full flex flex-col
        ${info.destacado
          ? 'border-indigo-500 bg-indigo-500/5 shadow-lg shadow-indigo-500/10'
          : 'border-gray-800 bg-gray-900'
        }
        ${esPlanActual ? 'ring-2 ring-green-500' : ''}
      `}
    >
      {/* Badge destacado */}
      {info.destacado && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-indigo-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
            {idioma === 'es' ? 'Popular' : 'Popular'}
          </span>
        </div>
      )}

      {/* Badge plan actual */}
      {esPlanActual && (
        <div className="absolute -top-3 right-4">
          <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
            {t.actual}
          </span>
        </div>
      )}

      {/* Nombre del plan */}
      <h3 className="text-lg font-bold text-white">
        {info.nombre[idioma]}
      </h3>

      {/* Descripción */}
      <p className="mt-1 text-sm text-gray-400">
        {info.descripcion[idioma]}
      </p>

      {/* Precio */}
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-3xl font-extrabold text-white">
          ${precio}
        </span>
        <span className="text-sm text-gray-400">
          {esAnual ? t.alAno : t.alMes}
        </span>
      </div>

      {/* Ahorro anual */}
      {esAnual && !esGratis && (
        <p className="mt-1 text-sm text-green-400 font-medium">
          {t.ahorro}
        </p>
      )}

      {/* Capacidad de estudiantes destacada (solo tarjetas de entrenador) */}
      {esEntrenador && estudiantesDestacado && (
        <div className="mt-4 py-2 px-3 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-center">
          <span className="text-base font-bold text-indigo-300">
            {estudiantesDestacado}
          </span>
        </div>
      )}

      {/* Lista de características */}
      <ul className="mt-4 space-y-2 flex-1">
        {caracteristicas.map((caracteristica, index) => (
          <li key={index} className="flex items-start gap-2">
            <svg
              className="w-4 h-4 text-green-500 shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm text-gray-300">
              {caracteristica}
            </span>
          </li>
        ))}
      </ul>

      {/* Botón de acción */}
      {!esGratis && (
        <button
          onClick={handleSeleccionar}
          disabled={cargando || esPlanActual || !aceptaTerminos}
          className={`
            mt-5 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors
            ${esPlanActual
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
              : info.destacado
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                : 'bg-gray-800 hover:bg-gray-700 text-white'
            }
            disabled:opacity-50
          `}
        >
          {cargando ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {idioma === 'es' ? 'Procesando...' : 'Processing...'}
            </span>
          ) : esPlanActual ? (
            t.actual
          ) : (
            t.seleccionar
          )}
        </button>
      )}

      {/* Error */}
      {error && (
        <p className="mt-2 text-sm text-red-400 text-center">
          {error}
        </p>
      )}
    </div>
  );
}
