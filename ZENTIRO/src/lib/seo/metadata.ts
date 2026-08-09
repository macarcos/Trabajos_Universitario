/**
 * Utilidades de SEO y metadatos
 */

import type { Metadata } from 'next';
import type { Idioma } from '@/lib/i18n';

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://zentiro.app';
const SITE_NAME = 'Zentiro';

interface MetadataParams {
  titulo: string;
  descripcion: string;
  imagen?: string;
  idioma?: Idioma;
  noIndex?: boolean;
  canonical?: string;
}

/**
 * Genera metadatos de SEO para una página
 */
export function generarMetadata({
  titulo,
  descripcion,
  imagen = '/og-image.jpg',
  idioma = 'es',
  noIndex = false,
  canonical,
}: MetadataParams): Metadata {
  const tituloCompleto = titulo === SITE_NAME ? titulo : `${titulo} | ${SITE_NAME}`;
  const urlImagen = imagen.startsWith('http') ? imagen : `${SITE_URL}${imagen}`;

  return {
    title: tituloCompleto,
    description: descripcion,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: canonical || undefined,
      languages: {
        'es': '/es',
        'en': '/en',
      },
    },
    openGraph: {
      title: tituloCompleto,
      description: descripcion,
      url: SITE_URL,
      siteName: SITE_NAME,
      images: [
        {
          url: urlImagen,
          width: 1200,
          height: 630,
          alt: titulo,
        },
      ],
      locale: idioma === 'es' ? 'es_ES' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: tituloCompleto,
      description: descripcion,
      images: [urlImagen],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

/**
 * Metadatos base de la aplicación
 */
export const metadataBase: Metadata = {
  title: {
    default: 'Zentiro - Tu entrenador personal con IA',
    template: '%s | Zentiro',
  },
  description: 'Rutinas y dietas personalizadas generadas por inteligencia artificial. Tu entrenador personal disponible 24/7.',
  keywords: [
    'fitness',
    'entrenamiento',
    'rutinas',
    'dietas',
    'inteligencia artificial',
    'entrenador personal',
    'gym',
    'nutrición',
    'ejercicio',
  ],
  authors: [{ name: 'Zentiro' }],
  creator: 'Zentiro',
  publisher: 'Zentiro',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    alternateLocale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Zentiro - Tu entrenador personal con IA',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@zentiro',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};
