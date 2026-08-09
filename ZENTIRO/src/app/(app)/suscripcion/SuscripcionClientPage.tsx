'use client';

/**
 * Página de suscripción (cliente)
 */

import { useState, useCallback } from 'react';
import { ListaPlanes, EstadoSuscripcion } from '@/components/pagos';
import { obtenerMiSuscripcionAction } from '@/app/actions/pagos';
import { useIdioma } from '@/contexts/IdiomaContext';
import type { PlanTipo } from '@/types/database.types';
import type { PlanCatalogo } from '@/lib/pagos/config';

const textos = {
  es: {
    titulo: 'Suscripción',
    subtitulo: 'Gestiona tu plan y revisa el uso de tus créditos',
  },
  en: {
    titulo: 'Subscription',
    subtitulo: 'Manage your plan and review your credit usage',
  },
};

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

interface SuscripcionClientPageProps {
  suscripcionInicial: SuscripcionActiva | null;
  esEntrenador?: boolean;
  planes: PlanCatalogo[];
}

export function SuscripcionClientPage({ suscripcionInicial, esEntrenador = false, planes }: SuscripcionClientPageProps) {
  const { idioma } = useIdioma();
  const t = textos[idioma];
  const [suscripcion, setSuscripcion] = useState(suscripcionInicial);

  const actualizarSuscripcion = useCallback(async () => {
    const { suscripcion: nuevaSuscripcion } = await obtenerMiSuscripcionAction();
    setSuscripcion(nuevaSuscripcion);
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          {t.titulo}
        </h1>
        <p className="mt-1 text-gray-400">
          {t.subtitulo}
        </p>
      </div>

      {/* Estado actual */}
      <div className="mb-8 max-w-md">
        <EstadoSuscripcion
          suscripcion={suscripcion}
          onActualizar={actualizarSuscripcion}
        />
      </div>

      {/* Separador */}
      <div className="border-t border-gray-800 mb-8" />

      {/* Lista de planes */}
      <ListaPlanes
        planActual={suscripcion?.plan}
        esEntrenador={esEntrenador}
        planes={planes}
      />
    </div>
  );
}
