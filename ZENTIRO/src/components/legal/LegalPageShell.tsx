import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Idioma } from '@/lib/i18n/config';

const textos = {
  es: {
    volver: 'Volver al inicio',
    terminos: 'Términos y Condiciones',
    privacidad: 'Política de Privacidad',
    reembolsos: 'Política de Reembolsos',
  },
  en: {
    volver: 'Back to home',
    terminos: 'Terms and Conditions',
    privacidad: 'Privacy Policy',
    reembolsos: 'Refund Policy',
  },
};

const rutas: Record<'terminos' | 'privacidad' | 'reembolsos', string> = {
  terminos: '/terminos',
  privacidad: '/privacidad',
  reembolsos: '/reembolsos',
};

export function LegalPageShell({
  idioma,
  paginaActual,
  children,
}: {
  idioma: Idioma;
  paginaActual: 'terminos' | 'privacidad' | 'reembolsos';
  children: ReactNode;
}) {
  const t = textos[idioma];
  const otras = (['terminos', 'privacidad', 'reembolsos'] as const).filter(
    (p) => p !== paginaActual
  );

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link
            href="/"
            className="text-emerald-400 hover:text-emerald-300 flex items-center gap-2 w-fit"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t.volver}
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">{children}</main>

      <footer className="border-t border-gray-800 py-6">
        <div className="max-w-4xl mx-auto px-4 flex flex-wrap gap-6 text-sm text-gray-500">
          {otras.map((p) => (
            <Link key={p} href={rutas[p]} className="hover:text-white transition-colors">
              {t[p]}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  );
}
