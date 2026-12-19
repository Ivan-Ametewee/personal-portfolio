/** Central TanStack Query keys. Everything under `admin` is private and cleared on sign-out. */
export const queryKeys = {
  profile: ['profile'] as const,
  experience: ['experience'] as const,
  education: ['education'] as const,
  projects: {
    all: ['projects'] as const,
    featured: ['projects', 'featured'] as const,
    list: () => ['projects', 'list'] as const,
  },
  admin: {
    all: ['admin'] as const,
    me: ['admin', 'me'] as const,
  },
};
