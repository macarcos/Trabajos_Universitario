/**
 * Página de inicio de sesión
 */

import { Suspense } from 'react';
import { LoginForm } from '@/components/auth';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Iniciar sesión | Zentiro',
  description: 'Inicia sesión en tu cuenta de Zentiro',
};

function LoginFormWrapper() {
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md mx-auto animate-pulse">
          <div className="h-10 bg-gray-800 rounded mb-4" />
          <div className="h-4 bg-gray-800 rounded w-2/3 mx-auto mb-8" />
          <div className="space-y-4">
            <div className="h-12 bg-gray-800 rounded" />
            <div className="h-12 bg-gray-800 rounded" />
            <div className="h-12 bg-gray-800 rounded" />
          </div>
        </div>
      }
    >
      <LoginFormWrapper />
    </Suspense>
  );
}
