/**
 * Panel de estudiantes del entrenador
 * Código de invitación fijo + lista de estudiantes conectados
 */

import { createClient, createServiceClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, EmptyState } from '@/components/ui';
import { ContadorEstudiantes } from '@/components/entrenador/ContadorEstudiantes';
import { ListaEstudiantes } from '@/components/entrenador/ListaEstudiantes';
import { CodigoInvitacion } from '@/components/entrenador/CodigoInvitacion';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { Perfil, Plan } from '@/types/database.types';

const TEXTOS = {
  es: {
    titulo: 'Mis Estudiantes',
    subtitulo: 'Gestiona tus clientes y asigna rutinas',
    sinEstudiantesTitulo: 'Sin estudiantes aún',
    sinEstudiantesDesc: 'Compartí tu código de invitación con tus clientes para que se conecten desde su cuenta.',
  },
  en: {
    titulo: 'My Students',
    subtitulo: 'Manage your clients and assign routines',
    sinEstudiantesTitulo: 'No students yet',
    sinEstudiantesDesc: 'Share your invitation code with your clients so they can connect from their account.',
  },
};

// Type definitions for Supabase query results
type PerfilEntrenador = Pick<Perfil, 'rol' | 'codigo_invitacion'>;

type EstudiantePerfil = Pick<Perfil,
  'id' | 'nombre_completo' | 'email' | 'avatar_url' | 'objetivo' | 'nivel'
>;

type SuscripcionPlan = {
  planes: Pick<Plan, 'max_estudiantes'> | null;
};

export const metadata: Metadata = {
  title: 'Mis Estudiantes | Zentiro',
};

export default async function EstudiantesPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Verificar que es entrenador (y traer su código de invitación fijo)
  const { data: perfilData } = await supabase
    .from('perfiles')
    .select('rol, codigo_invitacion')
    .eq('id', user.id)
    .single();

  const perfil = perfilData as PerfilEntrenador | null;

  if (perfil?.rol !== 'entrenador') {
    redirect('/dashboard');
  }

  // Se usa el cliente de servicio para las lecturas cruzadas (perfiles de otros
  // usuarios) para no depender de políticas RLS específicas para este cruce.
  const serviceClient = await createServiceClient();

  // Vínculos con estudiantes (entrenador_estudiante no tiene estados: si la fila
  // existe, el estudiante está conectado)
  const { data: vinculosData } = await serviceClient
    .from('entrenador_estudiante')
    .select('id, id_estudiante, creado_en')
    .eq('id_entrenador', user.id)
    .order('creado_en', { ascending: false });

  const vinculos = (vinculosData || []) as Array<{ id: string; id_estudiante: string; creado_en: string }>;

  let estudiantesConectados: Array<{ id: string; creado_en: string; estudiante: EstudiantePerfil }> = [];

  if (vinculos.length > 0) {
    const { data: perfilesData } = await serviceClient
      .from('perfiles')
      .select('id, nombre_completo, email, avatar_url, objetivo, nivel')
      .in('id', vinculos.map((v) => v.id_estudiante));

    const perfilesPorId = new Map(
      ((perfilesData || []) as EstudiantePerfil[]).map((p) => [p.id, p])
    );

    estudiantesConectados = vinculos
      .map((v) => {
        const estudiante = perfilesPorId.get(v.id_estudiante);
        return estudiante ? { id: v.id, creado_en: v.creado_en, estudiante } : null;
      })
      .filter((v): v is { id: string; creado_en: string; estudiante: EstudiantePerfil } => v !== null);
  }

  // Plan del entrenador para saber el límite de estudiantes
  const { data: suscripcionData } = await supabase
    .from('suscripciones')
    .select(`
      planes (
        max_estudiantes
      )
    `)
    .eq('id_perfil', user.id)
    .eq('estado', 'activa')
    .single();

  const suscripcion = suscripcionData as SuscripcionPlan | null;
  const maxEstudiantes = suscripcion?.planes?.max_estudiantes ?? 10;

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">{t.titulo}</h1>
        <p className="text-gray-400 mt-1">{t.subtitulo}</p>
      </div>

      {/* Código de invitación fijo */}
      <CodigoInvitacion codigo={perfil.codigo_invitacion} />

      {/* Contador de slots */}
      <ContadorEstudiantes
        activos={estudiantesConectados.length}
        maximo={maxEstudiantes}
        className="mb-6"
      />

      {/* Lista de estudiantes */}
      {estudiantesConectados.length === 0 ? (
        <Card>
          <EmptyState
            icono={
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            }
            titulo={t.sinEstudiantesTitulo}
            descripcion={t.sinEstudiantesDesc}
          />
        </Card>
      ) : (
        <ListaEstudiantes estudiantes={estudiantesConectados} />
      )}
    </div>
  );
}
