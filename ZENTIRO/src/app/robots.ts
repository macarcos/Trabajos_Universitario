/**
 * Robots.txt dinámico
 */

import { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://zentiro.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/dashboard/',
          '/rutinas/',
          '/dietas/',
          '/entrenar/',
          '/chat/',
          '/estudiantes/',
          '/suscripcion/',
          '/perfil/',
          '/onboarding/',
          '/auth/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
