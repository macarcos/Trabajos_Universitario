/**
 * Datos estructurados JSON-LD para SEO
 */

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://zentiro.app';

/**
 * Schema de la organización
 */
export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Zentiro',
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    sameAs: [
      'https://twitter.com/zentiro',
      'https://instagram.com/zentiro',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'soporte@zentiro.app',
    },
  };
}

/**
 * Schema de la aplicación de software
 */
export function softwareApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Zentiro',
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '1250',
    },
    description: 'Aplicación de fitness con inteligencia artificial para generar rutinas y dietas personalizadas',
  };
}

/**
 * Schema de página web
 */
export function webPageSchema(params: {
  titulo: string;
  descripcion: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: params.titulo,
    description: params.descripcion,
    url: params.url,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Zentiro',
      url: SITE_URL,
    },
  };
}

/**
 * Schema de artículo/blog
 */
export function articleSchema(params: {
  titulo: string;
  descripcion: string;
  imagen: string;
  autor: string;
  fechaPublicacion: string;
  fechaModificacion?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.titulo,
    description: params.descripcion,
    image: params.imagen,
    author: {
      '@type': 'Person',
      name: params.autor,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Zentiro',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    datePublished: params.fechaPublicacion,
    dateModified: params.fechaModificacion || params.fechaPublicacion,
  };
}

/**
 * Schema de FAQ
 */
export function faqSchema(preguntas: Array<{ pregunta: string; respuesta: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: preguntas.map((p) => ({
      '@type': 'Question',
      name: p.pregunta,
      acceptedAnswer: {
        '@type': 'Answer',
        text: p.respuesta,
      },
    })),
  };
}

/**
 * Schema de breadcrumbs
 */
export function breadcrumbSchema(items: Array<{ nombre: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.nombre,
      item: item.url,
    })),
  };
}

/**
 * Componente para insertar JSON-LD
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
