/** Central TanStack Query keys. Everything under `admin` is private and cleared on sign-out. */
export const queryKeys = {
  profile: ['profile'] as const,
  experience: ['experience'] as const,
  education: ['education'] as const,
  projectCategories: ['project-categories'] as const,
  skillCategories: ['skill-categories'] as const,
  technologies: ['technologies'] as const,
  projects: {
    all: ['projects'] as const,
    featured: ['projects', 'featured'] as const,
    list: (filters: object = {}) => ['projects', 'list', filters] as const,
    detail: (slug: string) => ['projects', 'detail', slug] as const,
  },
  admin: {
    all: ['admin'] as const,
    me: ['admin', 'me'] as const,
    dashboard: ['admin', 'dashboard'] as const,
    profile: ['admin', 'profile'] as const,
    experience: ['admin', 'experience'] as const,
    education: ['admin', 'education'] as const,
    skills: ['admin', 'skills'] as const,
    technologies: ['admin', 'technologies'] as const,
    media: ['admin', 'media'] as const,
    messages: {
      all: ['admin', 'messages'] as const,
      list: (status?: string) => ['admin', 'messages', 'list', status ?? 'ALL'] as const,
      detail: (id: string) => ['admin', 'messages', 'detail', id] as const,
    },
    projects: {
      all: ['admin', 'projects'] as const,
      list: ['admin', 'projects', 'list'] as const,
      detail: (id: string) => ['admin', 'projects', 'detail', id] as const,
    },
  },
};
