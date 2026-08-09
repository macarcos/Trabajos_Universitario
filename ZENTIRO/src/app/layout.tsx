/**
 * Layout raíz de la aplicación
 */

import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { cookies, headers } from 'next/headers';
import { AuthProvider } from '@/contexts/AuthContext';
import { IdiomaProvider } from '@/contexts/IdiomaContext';
import { IDIOMAS, IDIOMA_DEFAULT, detectarIdioma, type Idioma } from '@/lib/i18n';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'Zentiro - Rutinas y dietas personalizadas con IA',
    template: '%s | Zentiro',
  },
  description:
    'Genera rutinas de ejercicio y planes de alimentación personalizados con inteligencia artificial. Alcanza tus objetivos fitness con la ayuda de IA.',
  keywords: [
    'fitness',
    'rutinas',
    'dietas',
    'inteligencia artificial',
    'ejercicio',
    'nutrición',
    'entrenamiento',
    'gym',
  ],
  authors: [{ name: 'Zentiro' }],
  creator: 'Zentiro',
  publisher: 'Zentiro',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    alternateLocale: 'en_US',
    siteName: 'Zentiro',
    title: 'Zentiro - Rutinas y dietas personalizadas con IA',
    description:
      'Genera rutinas de ejercicio y planes de alimentación personalizados con inteligencia artificial.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zentiro',
    description: 'Rutinas y dietas personalizadas con IA',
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
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0f' },
  ],
};

async function obtenerIdiomaInicial(): Promise<Idioma> {
  const cookieStore = await cookies();
  const idiomaCookie = cookieStore.get('fitai-lang')?.value;

  if (idiomaCookie && (IDIOMAS as readonly string[]).includes(idiomaCookie)) {
    return idiomaCookie as Idioma;
  }

  const headersList = await headers();
  return detectarIdioma(headersList.get('accept-language') ?? undefined) ?? IDIOMA_DEFAULT;
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const idiomaInicial = await obtenerIdiomaInicial();

  return (
    <html lang={idiomaInicial} className={inter.variable} suppressHydrationWarning>
      <body className="font-sans antialiased bg-gray-950 text-white">
        <IdiomaProvider idiomaInicial={idiomaInicial}>
          <AuthProvider>{children}</AuthProvider>
        </IdiomaProvider>
      </body>
    </html>
  );
}
