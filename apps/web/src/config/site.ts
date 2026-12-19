export const site = {
  name: 'Ivan Seyram Ametewee',
  description: 'Projects, experience and contact details for Ivan Seyram Ametewee.',
} as const;

/** Public origin used for canonical and social URLs; set VITE_APP_URL in production. */
export function siteUrl(env: Record<string, string | undefined> = import.meta.env): string {
  const configured = env.VITE_APP_URL?.trim();
  return (configured || globalThis.location?.origin || '').replace(/\/+$/, '');
}
