/**
 * Página de recuperación de contraseña
 */

import { RecuperarContrasenaForm } from '@/components/auth';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Recuperar contraseña | Zentiro',
  description: 'Recupera el acceso a tu cuenta de Zentiro',
};

export default function RecuperarContrasenaPage() {
  return <RecuperarContrasenaForm />;
}
