/**
 * Configuración de internacionalización (i18n)
 */

export const IDIOMAS = ['es', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];

export const IDIOMA_DEFAULT: Idioma = 'en';

export const NOMBRES_IDIOMAS: Record<Idioma, string> = {
  es: 'Español',
  en: 'English',
};

export const BANDERAS_IDIOMAS: Record<Idioma, string> = {
  es: '🇪🇸',
  en: '🇺🇸',
};

/**
 * Detecta el idioma preferido del usuario
 */
export function detectarIdioma(acceptLanguage?: string): Idioma {
  if (!acceptLanguage) return IDIOMA_DEFAULT;

  const idiomas = acceptLanguage
    .split(',')
    .map((lang) => (lang.split(';')[0] ?? '').trim().toLowerCase().slice(0, 2));

  for (const idioma of idiomas) {
    if (IDIOMAS.includes(idioma as Idioma)) {
      return idioma as Idioma;
    }
  }

  return IDIOMA_DEFAULT;
}
