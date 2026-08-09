'use client';

/**
 * Banner de consentimiento de cookies
 */

import { useState, useEffect } from 'react';
import Link from 'next/link';

const COOKIE_CONSENT_KEY = 'fitai-cookies-consent';

export function BannerCookies() {
  const [mostrar, setMostrar] = useState(false);

  useEffect(() => {
    // Verificar si ya dio consentimiento
    const consentimiento = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consentimiento) {
      setMostrar(true);
    }
  }, []);

  const aceptarTodas = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      esenciales: true,
      preferencias: true,
      analiticas: true,
      fecha: new Date().toISOString(),
    }));
    setMostrar(false);
  };

  const soloEsenciales = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      esenciales: true,
      preferencias: false,
      analiticas: false,
      fecha: new Date().toISOString(),
    }));
    setMostrar(false);
  };

  if (!mostrar) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-gray-900 border-t border-gray-800 shadow-2xl">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm text-gray-300">
            Usamos cookies para mejorar tu experiencia. Al continuar, aceptas nuestra{' '}
            <Link href="/cookies" className="text-emerald-400 hover:underline">
              política de cookies
            </Link>
            .
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={soloEsenciales}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-700 rounded-lg hover:border-gray-600 transition-colors"
          >
            Solo esenciales
          </button>
          <button
            onClick={aceptarTodas}
            className="px-4 py-2 text-sm bg-emerald-500 text-black font-medium rounded-lg hover:bg-emerald-600 transition-colors"
          >
            Aceptar todas
          </button>
        </div>
      </div>
    </div>
  );
}
