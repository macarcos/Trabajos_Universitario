/**
 * Sitemap dinámico para SEO
 */

import { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://zentiro.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();

  // Páginas estáticas
  const paginasEstaticas: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: ahora,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/login`,
      lastModified: ahora,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/registro`,
      lastModified: ahora,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacidad`,
      lastModified: ahora,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terminos`,
      lastModified: ahora,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/cookies`,
      lastModified: ahora,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Versiones en inglés
  const paginasIngles: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/en`,
      lastModified: ahora,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/en/privacy`,
      lastModified: ahora,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/en/terms`,
      lastModified: ahora,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  return [...paginasEstaticas, ...paginasIngles];
}
