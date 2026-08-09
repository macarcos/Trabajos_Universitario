'use client';

/**
 * Página de Configuración (cliente): idioma y otras preferencias
 */

import Link from 'next/link';
import { Card } from '@/components/ui';
import { SelectorIdioma } from '@/components/ui/SelectorIdioma';
import { useIdioma } from '@/contexts/IdiomaContext';

const textos = {
  es: {
    titulo: 'Configuración',
    subtitulo: 'Preferencias de tu cuenta',
    idioma: 'Idioma',
    idiomaDescripcion: 'Elige el idioma en el que quieres ver la app',
    legal: 'Legal',
    terminos: 'Términos y Condiciones',
    privacidad: 'Política de Privacidad',
    reembolsos: 'Política de Reembolsos',
  },
  en: {
    titulo: 'Settings',
    subtitulo: 'Your account preferences',
    idioma: 'Language',
    idiomaDescripcion: 'Choose the language you want to see the app in',
    legal: 'Legal',
    terminos: 'Terms and Conditions',
    privacidad: 'Privacy Policy',
    reembolsos: 'Refund Policy',
  },
};

export function ConfiguracionClientPage() {
  const { idioma, cambiarIdioma } = useIdioma();
  const t = textos[idioma];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">{t.titulo}</h1>
      <p className="text-gray-400 mb-6">{t.subtitulo}</p>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">{t.idioma}</h2>
            <p className="text-sm text-gray-400 mt-1">{t.idiomaDescripcion}</p>
          </div>
          <SelectorIdioma
            idiomaActual={idioma}
            onChange={cambiarIdioma}
            variante="normal"
          />
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="text-lg font-semibold text-white mb-3">{t.legal}</h2>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/terminos" target="_blank" className="text-emerald-400 hover:text-emerald-300 hover:underline w-fit">
            {t.terminos}
          </Link>
          <Link href="/privacidad" target="_blank" className="text-emerald-400 hover:text-emerald-300 hover:underline w-fit">
            {t.privacidad}
          </Link>
          <Link href="/reembolsos" target="_blank" className="text-emerald-400 hover:text-emerald-300 hover:underline w-fit">
            {t.reembolsos}
          </Link>
        </div>
      </Card>
    </div>
  );
}
