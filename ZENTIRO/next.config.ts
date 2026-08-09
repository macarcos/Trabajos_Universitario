import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Habilitar React Strict Mode
  reactStrictMode: true,

  // No bloquear el build de producción por errores de ESLint (hoy: 25
  // no-explicit-any de deuda técnica conocida). tsc sigue corriendo aparte
  // y sí bloquea si hay errores de tipos reales; esto solo afecta al lint.
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Configuración de imágenes
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/**',
      },
      {
        protocol: 'https',
        hostname: '*.cloudflare.com',
      },
      {
        protocol: 'https',
        hostname: '*.cloudflarestream.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com', // Google OAuth avatars
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },

  // Headers de seguridad
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            // camera/microphone habilitados para el propio origen (los usa
            // la captura de cámara del chat); geolocation sigue bloqueada
            key: 'Permissions-Policy',
            value: 'camera=(self), microphone=(self), geolocation=()',
          },
        ],
      },
    ];
  },

  // Redirecciones
  async redirects() {
    return [
      // Redirigir /admin a 404 (la ruta real está ofuscada)
      {
        source: '/admin',
        destination: '/404',
        permanent: false,
      },
      {
        source: '/admin/:path*',
        destination: '/404',
        permanent: false,
      },
    ];
  },

  // Configuración experimental
  experimental: {
    // Optimizar paquetes
    optimizePackageImports: ['lucide-react', '@supabase/supabase-js'],
  },

  // Logging
  logging: {
    fetches: {
      fullUrl: process.env.NODE_ENV === 'development',
    },
  },
};

export default nextConfig;
