/**
 * Página de Política de Privacidad
 */

import type { Metadata } from 'next';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import { LegalPageShell } from '@/components/legal/LegalPageShell';
import { BilingualLegalContent } from '@/components/legal/BilingualLegalContent';
import { privacidadMd } from '@/content/legal/privacidad';

export const metadata: Metadata = {
  title: 'Política de Privacidad | Zentiro',
  description: 'Política de privacidad de Zentiro. Cómo recopilamos, usamos y protegemos tus datos personales.',
};

export default async function PrivacidadPage() {
  const idioma = await obtenerIdiomaActual();

  return (
    <LegalPageShell idioma={idioma} paginaActual="privacidad">
      <BilingualLegalContent en={privacidadMd.en} es={privacidadMd.es} />
    </LegalPageShell>
  );
}
