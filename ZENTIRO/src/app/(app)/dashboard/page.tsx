/**
 * Dashboard del usuario
 * Muestra resumen, accesos rapidos y estadisticas
 */

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/ui';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import type { Metadata } from 'next';
import type { ObjetivoTipo, NivelTipo } from '@/types/database.types';

const TEXTOS = {
  es: {
    hola: 'Hola',
    objetivoTexto: {
      perder_peso: 'perder peso',
      ganar_musculo: 'ganar músculo',
      mantener: 'mantenerte',
      resistencia: 'mejorar tu resistencia',
      flexibilidad: 'mejorar tu flexibilidad',
    },
    tuObjetivoEs: (obj: string) => `Tu objetivo es ${obj}.`,
    entrenasDias: (dias: number) => ` Entrenas ${dias} días a la semana.`,
    generarRutina: 'Generar Rutina',
    creditos10: '10 créditos',
    generarRutinaDesc: 'Crea una rutina de ejercicios personalizada con IA adaptada a tu objetivo y nivel.',
    generarDieta: 'Generar Dieta',
    creditos15: '15 créditos',
    generarDietaDesc: 'Obtén un plan de alimentación con macros adaptado a tus necesidades y preferencias.',
    crearNueva: 'Crear nueva',
    entrenar: 'Entrenar',
    modoEntrenamiento: 'Modo entrenamiento',
    entrenarDesc: 'Inicia tu entrenamiento con temporizador, registro de series y seguimiento en tiempo real.',
    comenzar: 'Comenzar',
    misRutinas: 'Mis Rutinas',
    verTodas: 'Ver todas',
    sinRutinas: 'Aún no tienes rutinas',
    crearPrimeraRutina: 'Crear mi primera rutina',
    misDietas: 'Mis Dietas',
    sinDietas: 'Aún no tienes planes de dieta',
    crearPrimeraDieta: 'Crear mi primera dieta',
    creditosBajosTitulo: 'Créditos bajos',
    teQuedan: (n: number) => `Te quedan ${n} créditos este mes.`,
    mejoraTuPlan: 'Mejora tu plan',
    paraObtenerMas: 'para obtener más.',
    sinCreditosTitulo: 'Sin créditos',
    sinCreditosDesc: 'Has alcanzado tu límite mensual. Tus créditos se renovarán en tu próxima fecha de facturación o puedes',
    mejorarTuPlanPunto: 'mejorar tu plan',
    locale: 'es-ES',
  },
  en: {
    hola: 'Hi',
    objetivoTexto: {
      perder_peso: 'lose weight',
      ganar_musculo: 'build muscle',
      mantener: 'maintain your shape',
      resistencia: 'improve your endurance',
      flexibilidad: 'improve your flexibility',
    },
    tuObjetivoEs: (obj: string) => `Your goal is to ${obj}.`,
    entrenasDias: (dias: number) => ` You train ${dias} days a week.`,
    generarRutina: 'Generate Routine',
    creditos10: '10 credits',
    generarRutinaDesc: 'Create a personalized AI workout routine tailored to your goal and level.',
    generarDieta: 'Generate Diet',
    creditos15: '15 credits',
    generarDietaDesc: 'Get a meal plan with macros tailored to your needs and preferences.',
    crearNueva: 'Create new',
    entrenar: 'Train',
    modoEntrenamiento: 'Training mode',
    entrenarDesc: 'Start your workout with a timer, set tracking and real-time progress.',
    comenzar: 'Start',
    misRutinas: 'My Routines',
    verTodas: 'View all',
    sinRutinas: "You don't have any routines yet",
    crearPrimeraRutina: 'Create my first routine',
    misDietas: 'My Diets',
    sinDietas: "You don't have any diet plans yet",
    crearPrimeraDieta: 'Create my first diet',
    creditosBajosTitulo: 'Low credits',
    teQuedan: (n: number) => `You have ${n} credits left this month.`,
    mejoraTuPlan: 'Upgrade your plan',
    paraObtenerMas: 'to get more.',
    sinCreditosTitulo: 'No credits',
    sinCreditosDesc: 'You have reached your monthly limit. Your credits will renew on your next billing date, or you can',
    mejorarTuPlanPunto: 'upgrade your plan',
    locale: 'en-US',
  },
};

// Tipos para los datos de la pagina
type PerfilData = {
  nombre_completo: string | null;
  objetivo: ObjetivoTipo | null;
  nivel: NivelTipo | null;
  dias_entrenamiento: number | null;
  onboarding_completado: boolean;
};

type SuscripcionData = { id: string };
type CreditosData = { creditos_asignados: number; creditos_usados: number };
type RutinaData = { id: string; nombre: string; creado_en: string };
type DietaData = { id: string; nombre: string; creado_en: string };

export const metadata: Metadata = {
  title: 'Dashboard | Zentiro',
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Obtener datos en paralelo (excepto creditos que necesita la suscripcion primero)
  const [perfilResult, suscripcionResult, rutinasResult, dietasResult] = await Promise.all([
    supabase
      .from('perfiles')
      .select('nombre_completo, objetivo, nivel, dias_entrenamiento, onboarding_completado')
      .eq('id', user.id)
      .single(),
    supabase
      .from('suscripciones')
      .select('id')
      .eq('id_perfil', user.id)
      .eq('estado', 'activa')
      .single(),
    supabase
      .from('rutinas')
      .select('id, nombre, creado_en')
      .eq('id_perfil', user.id)
      .eq('es_plantilla', false)
      .order('creado_en', { ascending: false })
      .limit(3),
    supabase
      .from('dietas')
      .select('id, nombre, creado_en')
      .eq('id_perfil', user.id)
      .order('creado_en', { ascending: false })
      .limit(3),
  ]);

  const perfil = perfilResult.data as PerfilData | null;
  const suscripcion = suscripcionResult.data as SuscripcionData | null;

  // Obtener creditos del ciclo activo (requiere id de suscripcion)
  let creditos: CreditosData | null = null;
  if (suscripcion) {
    const { data: creditosData } = await supabase
      .from('creditos_ciclo')
      .select('creditos_asignados, creditos_usados')
      .eq('id_suscripcion', suscripcion.id)
      .eq('activo', true)
      .single();
    creditos = creditosData as CreditosData | null;
  }
  const rutinas = (rutinasResult.data || []) as RutinaData[];
  const dietas = (dietasResult.data || []) as DietaData[];

  if (!perfil?.onboarding_completado) {
    redirect('/onboarding');
  }

  const idioma = await obtenerIdiomaActual();
  const t = TEXTOS[idioma];

  const creditosDisponibles = (creditos?.creditos_asignados ?? 0) - (creditos?.creditos_usados ?? 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Saludo */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          {t.hola}, {perfil.nombre_completo?.split(' ')[0] || (idioma === 'es' ? 'Usuario' : 'there')}!
        </h1>
        <p className="text-gray-400 mt-1">
          {perfil.objetivo && t.tuObjetivoEs(t.objetivoTexto[perfil.objetivo as keyof typeof t.objetivoTexto] || perfil.objetivo)}
          {perfil.dias_entrenamiento && t.entrenasDias(perfil.dias_entrenamiento)}
        </p>
      </div>

      {/* Acciones rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
        {/* Generar Rutina */}
        <Link href="/rutinas/nueva" className="block">
          <Card hover className="h-full">
            <CardHeader
              icono={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
              iconoColor="bg-emerald-500/20 text-emerald-400"
              titulo={t.generarRutina}
              subtitulo={t.creditos10}
            />
            <p className="text-gray-400 text-sm">
              {t.generarRutinaDesc}
            </p>
            <div className="mt-4 flex items-center text-emerald-400 text-sm font-medium">
              {t.crearNueva}
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
        </Link>

        {/* Generar Dieta */}
        <Link href="/dietas/nueva" className="block">
          <Card hover className="h-full">
            <CardHeader
              icono={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              }
              iconoColor="bg-purple-500/20 text-purple-400"
              titulo={t.generarDieta}
              subtitulo={t.creditos15}
            />
            <p className="text-gray-400 text-sm">
              {t.generarDietaDesc}
            </p>
            <div className="mt-4 flex items-center text-purple-400 text-sm font-medium">
              {t.crearNueva}
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
        </Link>

        {/* Entrenar */}
        <Link href="/entrenar" className="block">
          <Card hover className="h-full">
            <CardHeader
              icono={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              iconoColor="bg-orange-500/20 text-orange-400"
              titulo={t.entrenar}
              subtitulo={t.modoEntrenamiento}
            />
            <p className="text-gray-400 text-sm">
              {t.entrenarDesc}
            </p>
            <div className="mt-4 flex items-center text-orange-400 text-sm font-medium">
              {t.comenzar}
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
        </Link>
      </div>

      {/* Grid de contenido */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mis Rutinas */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">{t.misRutinas}</h2>
            <Link href="/rutinas" className="text-sm text-emerald-400 hover:text-emerald-300">
              {t.verTodas}
            </Link>
          </div>

          {rutinas.length === 0 ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <p className="text-gray-500 text-sm mb-4">{t.sinRutinas}</p>
              <Link
                href="/rutinas/nueva"
                className="inline-flex items-center px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg text-sm font-medium hover:bg-emerald-500/30 transition-colors"
              >
                {t.crearPrimeraRutina}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {rutinas.map((rutina) => (
                <Link
                  key={rutina.id}
                  href={`/rutinas/${rutina.id}`}
                  className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <div className="p-2 bg-emerald-500/20 rounded-lg">
                    <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{rutina.nombre}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(rutina.creado_en).toLocaleDateString(t.locale)}
                    </p>
                  </div>
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Mis Dietas */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">{t.misDietas}</h2>
            <Link href="/dietas" className="text-sm text-purple-400 hover:text-purple-300">
              {t.verTodas}
            </Link>
          </div>

          {dietas.length === 0 ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              </div>
              <p className="text-gray-500 text-sm mb-4">{t.sinDietas}</p>
              <Link
                href="/dietas/nueva"
                className="inline-flex items-center px-4 py-2 bg-purple-500/20 text-purple-400 rounded-lg text-sm font-medium hover:bg-purple-500/30 transition-colors"
              >
                {t.crearPrimeraDieta}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {dietas.map((dieta) => (
                <Link
                  key={dieta.id}
                  href={`/dietas/${dieta.id}`}
                  className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{dieta.nombre}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(dieta.creado_en).toLocaleDateString(t.locale)}
                    </p>
                  </div>
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Alerta de créditos bajos */}
      {creditosDisponibles <= 10 && creditosDisponibles > 0 && (
        <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/30 rounded-xl">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-orange-400">{t.creditosBajosTitulo}</h3>
              <p className="text-sm text-gray-400 mt-1">
                {t.teQuedan(creditosDisponibles)}{' '}
                <Link href="/suscripcion" className="text-orange-400 hover:underline">
                  {t.mejoraTuPlan}
                </Link>{' '}
                {t.paraObtenerMas}
              </p>
            </div>
          </div>
        </div>
      )}

      {creditosDisponibles === 0 && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium text-red-400">{t.sinCreditosTitulo}</h3>
              <p className="text-sm text-gray-400 mt-1">
                {t.sinCreditosDesc}{' '}
                <Link href="/suscripcion" className="text-red-400 hover:underline">
                  {t.mejorarTuPlanPunto}
                </Link>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
