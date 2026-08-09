/**
 * Página de registro
 */

import { RegistroForm } from '@/components/auth';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Crear cuenta | Zentiro',
  description: 'Crea tu cuenta en Zentiro y comienza tu viaje fitness con IA',
};

export default function RegistroPage() {
  return <RegistroForm />;
}
