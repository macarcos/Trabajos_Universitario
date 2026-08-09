/**
 * Página de Política de Reembolsos
 */

import type { Metadata } from 'next';
import { obtenerIdiomaActual } from '@/lib/i18n/servidor';
import { LegalPageShell } from '@/components/legal/LegalPageShell';
import { BilingualLegalContent } from '@/components/legal/BilingualLegalContent';
import { reembolsosMd } from '@/content/legal/reembolsos';

export const metadata: Metadata = {
  title: 'Política de Reembolsos | Zentiro',
  description: 'Política de reembolsos de Zentiro: ventana de 7 días, créditos de IA y cómo solicitar un reembolso.',
};

export default async function ReembolsosPage() {
  const idioma = await obtenerIdiomaActual();

  return (
    <LegalPageShell idioma={idioma} paginaActual="reembolsos">
      <BilingualLegalContent en={reembolsosMd.en} es={reembolsosMd.es} />
    </LegalPageShell>
  );
}
