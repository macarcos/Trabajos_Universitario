/**
 * Página de Política de Cookies
 */

import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Cookies',
  description: 'Información sobre el uso de cookies en Zentiro y cómo gestionarlas.',
};

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link href="/" className="text-emerald-400 hover:text-emerald-300 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver al inicio
          </Link>
        </div>
      </header>

      {/* Contenido */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-white mb-2">Política de Cookies</h1>
        <p className="text-gray-400 mb-8">Última actualización: Enero 2025</p>

        <div className="prose prose-invert prose-emerald max-w-none">
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">¿Qué son las cookies?</h2>
            <p className="text-gray-300">
              Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando visitas un sitio web. Se utilizan para recordar tus preferencias, mantener tu sesión iniciada y mejorar tu experiencia.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Cookies que Utilizamos</h2>

            <h3 className="text-lg font-medium text-white mt-6 mb-3">Cookies Esenciales</h3>
            <p className="text-gray-300 mb-4">
              Necesarias para el funcionamiento del sitio. No pueden desactivarse.
            </p>
            <div className="bg-gray-900 rounded-lg p-4 mb-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400">
                    <th className="pb-2">Cookie</th>
                    <th className="pb-2">Propósito</th>
                    <th className="pb-2">Duración</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">sb-access-token</td>
                    <td className="py-2">Autenticación de usuario</td>
                    <td className="py-2">1 hora</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">sb-refresh-token</td>
                    <td className="py-2">Renovación de sesión</td>
                    <td className="py-2">7 días</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-lg font-medium text-white mt-6 mb-3">Cookies de Preferencias</h3>
            <p className="text-gray-300 mb-4">
              Guardan tus preferencias como idioma y tema.
            </p>
            <div className="bg-gray-900 rounded-lg p-4 mb-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400">
                    <th className="pb-2">Cookie</th>
                    <th className="pb-2">Propósito</th>
                    <th className="pb-2">Duración</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">fitai-lang</td>
                    <td className="py-2">Preferencia de idioma</td>
                    <td className="py-2">1 año</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">fitai-sidebar</td>
                    <td className="py-2">Estado del menú lateral</td>
                    <td className="py-2">Sesión</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-lg font-medium text-white mt-6 mb-3">Cookies Analíticas</h3>
            <p className="text-gray-300 mb-4">
              Nos ayudan a entender cómo usas la plataforma para mejorarla.
            </p>
            <div className="bg-gray-900 rounded-lg p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400">
                    <th className="pb-2">Cookie</th>
                    <th className="pb-2">Propósito</th>
                    <th className="pb-2">Duración</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">_ga</td>
                    <td className="py-2">Google Analytics (opcional)</td>
                    <td className="py-2">2 años</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Cookies de Terceros</h2>
            <p className="text-gray-300 mb-4">Utilizamos servicios de terceros que pueden establecer cookies:</p>
            <ul className="list-disc list-inside text-gray-300 space-y-2">
              <li><strong>Supabase:</strong> Autenticación y sesión de usuario</li>
              <li><strong>Cloudflare:</strong> Seguridad y rendimiento</li>
              <li><strong>Lemon Squeezy:</strong> Procesamiento de pagos (en página de checkout)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Cómo Gestionar las Cookies</h2>
            <p className="text-gray-300 mb-4">
              Puedes controlar las cookies desde la configuración de tu navegador:
            </p>
            <ul className="list-disc list-inside text-gray-300 space-y-2">
              <li><strong>Chrome:</strong> Configuración → Privacidad y seguridad → Cookies</li>
              <li><strong>Firefox:</strong> Opciones → Privacidad y seguridad → Cookies</li>
              <li><strong>Safari:</strong> Preferencias → Privacidad → Cookies</li>
              <li><strong>Edge:</strong> Configuración → Cookies y permisos del sitio</li>
            </ul>
            <p className="text-gray-400 mt-4 text-sm">
              Nota: Desactivar cookies esenciales puede afectar el funcionamiento de la aplicación.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Actualizaciones</h2>
            <p className="text-gray-300">
              Esta política puede actualizarse periódicamente. Te notificaremos de cambios significativos a través de la aplicación o por email.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Contacto</h2>
            <p className="text-gray-300">
              Para preguntas sobre cookies:{' '}
              <a href="mailto:privacidad@zentiro.app" className="text-emerald-400 hover:underline">
                privacidad@zentiro.app
              </a>
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6">
        <div className="max-w-4xl mx-auto px-4 flex gap-6 text-sm text-gray-500">
          <Link href="/privacidad" className="hover:text-white">Política de privacidad</Link>
          <Link href="/terminos" className="hover:text-white">Términos de servicio</Link>
        </div>
      </footer>
    </div>
  );
}
