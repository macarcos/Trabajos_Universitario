/**
 * Página de Términos y Condiciones
 */

import type { Metadata } from 'next';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import { LegalPageShell } from '@/components/legal/LegalPageShell';
import { BilingualLegalContent } from '@/components/legal/BilingualLegalContent';
import { terminosMd } from '@/content/legal/terminos';

export const metadata: Metadata = {
  title: 'Términos y Condiciones | Zentiro',
  description: 'Términos y condiciones de uso de Zentiro. Lee nuestras políticas antes de usar el servicio.',
};

export default async function TerminosPage() {
  const idioma = await obtenerIdiomaActual();

  return (
    <LegalPageShell idioma={idioma} paginaActual="terminos">
      <BilingualLegalContent en={terminosMd.en} es={terminosMd.es} />
    </LegalPageShell>
  );
}
