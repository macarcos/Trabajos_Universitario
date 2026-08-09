/**
 * Landing page pública (placeholder)
 * Se implementará completamente en el Módulo 9
 */

import Link from 'next/link';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import { Footer } from '@/components/layout/Footer';

const textos = {
  es: {
    marca: 'Zentiro',
    iniciarSesion: 'Iniciar sesión',
    comenzarGratis: 'Comenzar gratis',
    yaTengoCuenta: 'Ya tengo cuenta',
    heroTitulo: 'Rutinas y dietas',
    heroTituloAcento: 'personalizadas con IA',
    heroSubtitulo:
      'Genera planes de entrenamiento y alimentación adaptados a tus objetivos, nivel y disponibilidad. Potenciado por inteligencia artificial.',
    feature1Titulo: 'Rutinas con IA',
    feature1Desc: 'Ejercicios personalizados según tu nivel y objetivos',
    feature2Titulo: 'Planes nutricionales',
    feature2Desc: 'Dietas adaptadas a tus macros y preferencias',
    feature3Titulo: 'Entrenadores',
    feature3Desc: 'Conecta con entrenadores profesionales',
    estadoTitulo: 'Estado del desarrollo:',
    estadoTexto: 'Módulo 2 (Auth y roles) completado. La landing page completa se implementará en el Módulo 9.',
    derechos: 'Todos los derechos reservados',
  },
  en: {
    marca: 'Zentiro',
    iniciarSesion: 'Log in',
    comenzarGratis: 'Start free',
    yaTengoCuenta: 'I already have an account',
    heroTitulo: 'Personalized routines',
    heroTituloAcento: 'and diets powered by AI',
    heroSubtitulo:
      'Generate training and meal plans tailored to your goals, level and availability. Powered by artificial intelligence.',
    feature1Titulo: 'AI routines',
    feature1Desc: 'Exercises personalized to your level and goals',
    feature2Titulo: 'Nutrition plans',
    feature2Desc: 'Diets adapted to your macros and preferences',
    feature3Titulo: 'Trainers',
    feature3Desc: 'Connect with professional trainers',
    estadoTitulo: 'Development status:',
    estadoTexto: 'Module 2 (Auth and roles) completed. The full landing page will ship in Module 9.',
    derechos: 'All rights reserved',
  },
};

export default async function HomePage() {
  const idioma = await obtenerIdiomaActual();
  const t = textos[idioma];

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 text-emerald-400">
              <svg
                className="h-8 w-8"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M16 2L4 8v16l12 6 12-6V8L16 2z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 12a4 4 0 100 8 4 4 0 000-8z"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M16 8v4M16 20v4M12 16H8M24 16h-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-xl font-bold">{t.marca}</span>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-gray-400 hover:text-white transition-colors"
              >
                {t.iniciarSesion}
              </Link>
              <Link
                href="/registro"
                className="px-4 py-2 bg-emerald-500 text-black font-semibold rounded-lg hover:bg-emerald-400 transition-colors"
              >
                {t.comenzarGratis}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            {t.heroTitulo}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-500">
              {t.heroTituloAcento}
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            {t.heroSubtitulo}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/registro"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-400 to-emerald-500
                         text-black font-semibold rounded-xl hover:from-emerald-500 hover:to-emerald-600
                         transition-all duration-200 shadow-lg shadow-emerald-500/25"
            >
              {t.comenzarGratis}
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 bg-gray-800 text-white font-semibold
                         rounded-xl hover:bg-gray-700 transition-all duration-200 border border-gray-700"
            >
              {t.yaTengoCuenta}
            </Link>
          </div>

          {/* Features preview */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 bg-gray-900/50 border border-gray-800 rounded-xl">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-emerald-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                {t.feature1Titulo}
              </h3>
              <p className="text-gray-500 text-sm">
                {t.feature1Desc}
              </p>
            </div>

            <div className="p-6 bg-gray-900/50 border border-gray-800 rounded-xl">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-purple-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                {t.feature2Titulo}
              </h3>
              <p className="text-gray-500 text-sm">
                {t.feature2Desc}
              </p>
            </div>

            <div className="p-6 bg-gray-900/50 border border-gray-800 rounded-xl">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                {t.feature3Titulo}
              </h3>
              <p className="text-gray-500 text-sm">
                {t.feature3Desc}
              </p>
            </div>
          </div>

          {/* Nota de desarrollo */}
          <div className="mt-12 p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
            <p className="text-gray-400 text-sm">
              <strong className="text-gray-300">{t.estadoTitulo}</strong>{' '}
              {t.estadoTexto}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
