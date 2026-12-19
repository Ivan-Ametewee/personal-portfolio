import { safeHref } from '@/lib/safe-href';
import type { Profile } from './profile.types';

export type ContactMethod = { label: string; href: string; display: string };

/** Public contact methods present on the profile, in a fixed order; missing or unsafe ones are left out. */
export function contactMethods(profile: Pick<Profile, 'email' | 'socialLinks'>): ContactMethod[] {
  const methods: ContactMethod[] = [];
  if (profile.email) methods.push({ label: 'Email', href: `mailto:${profile.email}`, display: profile.email });
  const links: [string, string | null][] = [
    ['GitHub', profile.socialLinks.github],
    ['LinkedIn', profile.socialLinks.linkedin],
    ['Website', profile.socialLinks.website],
  ];
  for (const [label, value] of links) {
    const href = safeHref(value);
    if (href) methods.push({ label, href, display: new URL(href).host.replace(/^www\./, '') + new URL(href).pathname.replace(/\/$/, '') });
  }
  return methods;
}
