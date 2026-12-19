export type NavItem = { label: string; to: string };

/** Primary public navigation, shared by the header, mobile menu and footer. Home is the brand link. */
export const publicNavigation: readonly NavItem[] = [
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Experience', to: '/experience' },
  { label: 'Contact', to: '/contact' },
];
