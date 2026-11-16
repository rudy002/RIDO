/** Responsable de Rido et contact, affichés dans les pages légales et « Aide et contact ». */
export const LEGAL_OWNER = 'Rudy Haddad';
export const CONTACT_EMAIL = 'rudyhaddad.job@gmail.com';
/** Date de la dernière version des pages légales (à changer avec leur texte). */
export const LEGAL_UPDATED = new Date(2026, 10, 16);

export function contactUrl(subject?: string): string {
  return subject
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
    : `mailto:${CONTACT_EMAIL}`;
}

/** Les pages légales (Expo Router). */
export const LEGAL_PAGES = {
  terms: '/legal/terms',
  privacy: '/legal/privacy',
  deleteAccount: '/legal/delete-account',
} as const;
