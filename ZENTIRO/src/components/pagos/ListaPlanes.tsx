'use client';

/**
 * Lista de planes con toggle mensual/anual
 */

import { useState } from 'react';
import Link from 'next/link';
import { TarjetaPlan } from './TarjetaPlan';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { PlanTipo } from '@/types/database.types';
import type { PlanCatalogo } from '@/lib/pagos/config';

interface ListaPlanesProps {
  planActual?: PlanTipo;
  esEntrenador?: boolean;
  planes: PlanCatalogo[];
}

const PLANES_ORDEN: PlanTipo[] = ['gratis', 'normal', 'pro', 'premium'];

export function ListaPlanes({ planActual, esEntrenador = false, planes }: ListaPlanesProps) {
  const { idioma } = useIdioma();
  const [esAnual, setEsAnual] = useState(false);

  const textos = {
    es: {
      titulo: 'Planes y precios',
      subtitulo: 'Elige el plan que mejor se adapte a tus necesidades',
      mensual: 'Mensual',
      anual: 'Anual',
      descuento: 'Ahorra 17%',
      aceptoPrefijo: 'Acepto los',
      terminosLink: 'Términos y Condiciones',
      aceptoY: 'y la',
      reembolsosLink: 'Política de Reembolsos',
    },
    en: {
      titulo: 'Plans & Pricing',
      subtitulo: 'Choose the plan that best fits your needs',
      mensual: 'Monthly',
      anual: 'Annual',
      descuento: 'Save 17%',
      aceptoPrefijo: 'I agree to the',
      terminosLink: 'Terms and Conditions',
      aceptoY: 'and the',
      reembolsosLink: 'Refund Policy',
    },
  };

  const t = textos[idioma];
  const [aceptaTerminos, setAceptaTerminos] = useState(false);

  // Entrenador: los planes con límite de estudiantes definido, ordenados de
  // menor a mayor capacidad (Básico -> Pro -> Premium). Usuario: el orden fijo
  // de siempre. Ambos casos leen los números reales de "planes", nunca hardcodeados.
  const planesAMostrar = esEntrenador
    ? [...planes]
        .filter((p) => p.max_estudiantes !== null)
        .sort((a, b) => (a.max_estudiantes ?? 0) - (b.max_estudiantes ?? 0))
    : PLANES_ORDEN
        .map((clave) => planes.find((p) => p.clave === clave))
        .filter((p): p is (typeof planes)[number] => !!p);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white">
          {t.titulo}
        </h2>
        <p className="mt-2 text-gray-400">
          {t.subtitulo}
        </p>

        {/* Toggle mensual/anual */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <span
            className={`text-sm font-medium ${
              !esAnual ? 'text-white' : 'text-gray-500'
            }`}
          >
            {t.mensual}
          </span>

          <button
            onClick={() => setEsAnual(!esAnual)}
            className={`
              relative inline-flex h-6 w-11 items-center rounded-full transition-colors
              ${esAnual ? 'bg-indigo-600' : 'bg-gray-700'}
            `}
          >
            <span
              className={`
                inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                ${esAnual ? 'translate-x-6' : 'translate-x-1'}
              `}
            />
          </button>

          <span
            className={`text-sm font-medium ${
              esAnual ? 'text-white' : 'text-gray-500'
            }`}
          >
            {t.anual}
          </span>

          {esAnual && (
            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-500/20 text-green-400">
              {t.descuento}
            </span>
          )}
        </div>
      </div>

      {/* Aceptación de términos, requerida antes de poder comprar cualquier plan */}
      <label className="mb-4 flex items-start justify-center gap-3 text-sm text-gray-400 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={aceptaTerminos}
          onChange={(e) => setAceptaTerminos(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-700 bg-gray-900/50 text-emerald-500 focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-0"
        />
        <span>
          {t.aceptoPrefijo}{' '}
          <Link
            href="/terminos"
            target="_blank"
            className="text-emerald-400 hover:text-emerald-300 hover:underline"
          >
            {t.terminosLink}
          </Link>{' '}
          {t.aceptoY}{' '}
          <Link
            href="/reembolsos"
            target="_blank"
            className="text-emerald-400 hover:text-emerald-300 hover:underline"
          >
            {t.reembolsosLink}
          </Link>
        </span>
      </label>

      {/* Grid de planes */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${esEntrenador ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-4 items-start`}>
        {planesAMostrar.map((planDb) => (
          <TarjetaPlan
            key={planDb.clave}
            plan={planDb.clave}
            planDb={planDb}
            planActual={planActual}
            esAnual={esAnual}
            esEntrenador={esEntrenador}
            aceptaTerminos={aceptaTerminos}
          />
        ))}
      </div>
    </div>
  );
}
