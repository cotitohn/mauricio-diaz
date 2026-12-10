export const SITE_ORIGIN = 'https://cotitohn.github.io';
export const BASE_PATH = '/mauricio-diaz';
/** Sitio canónico (v3) desde 2026-12-10. Esta copia (v1) es archivo con noindex. */
export const CANONICAL_ORIGIN = 'https://cotitohn.github.io/mauricio-diaz-v3';

export function canonicalAbs(locale) {
  const lang = locale === 'en' ? 'en' : 'es';
  return `${CANONICAL_ORIGIN}/${lang}/`;
}
export const PHONE_E164 = '50433957261';
export const PHONE_DISPLAY = '+504 3395-7261';
export const LINKEDIN = 'https://www.linkedin.com/in/mauriciodiazhn/';
export const GITHUB = 'https://github.com/cotitohn';
export const STUDIO_URL = 'https://cotitohn.github.io/';
export const STUDIO_NAME = 'CotitoHN Autonomous Digital Studio';
export const PERSON_NAME = 'Mauricio Diaz';
export const FIXED_SEED = 20161201;

export function abs(pathname) {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return new URL(`${BASE_PATH}${path}`, SITE_ORIGIN).href;
}

export function wa(message) {
  return `https://wa.me/${PHONE_E164}?text=${encodeURIComponent(message)}`;
}

export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''));
}
