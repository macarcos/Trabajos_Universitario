'use client';

/**
 * Footer de la aplicación
 */

import Link from 'next/link';
import { useIdioma } from '@/contexts/IdiomaContext';

const textos = {
  es: {
    derechos: 'Todos los derechos reservados',
    privacidad: 'Privacidad',
    terminos: 'Términos',
    reembolsos: 'Reembolsos',
    cookies: 'Cookies',
    contacto: 'Contacto',
  },
  en: {
    derechos: 'All rights reserved',
    privacidad: 'Privacy',
    terminos: 'Terms',
    reembolsos: 'Refunds',
    cookies: 'Cookies',
    contacto: 'Contact',
  },
};

export function Footer() {
  const { idioma } = useIdioma();
  const t = textos[idioma];
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-800 bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo y copyright */}
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-emerald-400">
              <svg
                className="h-6 w-6"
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
              </svg>
              <span className="font-bold">Zentiro</span>
            </Link>
            <span className="text-sm text-gray-500">
              © {year} Zentiro. {t.derechos}.
            </span>
          </div>

          {/* Links legales */}
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/privacidad" className="text-gray-400 hover:text-white transition-colors">
              {t.privacidad}
            </Link>
            <Link href="/terminos" className="text-gray-400 hover:text-white transition-colors">
              {t.terminos}
            </Link>
            <Link href="/reembolsos" className="text-gray-400 hover:text-white transition-colors">
              {t.reembolsos}
            </Link>
            <Link href="/cookies" className="text-gray-400 hover:text-white transition-colors">
              {t.cookies}
            </Link>
            <a href="mailto:soporte@zentiro.app" className="text-gray-400 hover:text-white transition-colors">
              {t.contacto}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
