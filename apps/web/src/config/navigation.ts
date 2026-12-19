export type NavItem = { label: string; to: string };

/** Primary public navigation, shared by the header, mobile menu and footer. Home is the brand link. */
export const publicNavigation: readonly NavItem[] = [
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Experience', to: '/experience' },
  { label: 'Contact', to: '/contact' },
];

export type AdminNavItem = NavItem & { end?: boolean };

/** Admin sections; entries are added as each management screen is built. */
export const adminNavigation: readonly AdminNavItem[] = [
  { label: 'Dashboard', to: '/admin', end: true },
  { label: 'Profile', to: '/admin/profile' },
  { label: 'Projects', to: '/admin/projects' },
  { label: 'Experience', to: '/admin/experience' },
  { label: 'Education', to: '/admin/education' },
  { label: 'Skills', to: '/admin/skills' },
  { label: 'Technologies', to: '/admin/technologies' },
  { label: 'Media', to: '/admin/media' },
  { label: 'Messages', to: '/admin/messages' },
];
