/** Every API path the frontend calls. Components use these instead of building URLs. */
const id = (value: string) => encodeURIComponent(value);

export const endpoints = {
  health: '/health',
  profile: '/profile',
  projects: {
    list: '/projects',
    featured: '/projects/featured',
    detail: (slug: string) => `/projects/${id(slug)}`,
  },
  projectCategories: '/project-categories',
  technologies: '/technologies',
  experience: '/experience',
  education: '/education',
  skills: '/skills',
  skillCategories: '/skill-categories',
  contactMessages: '/contact-messages',
  admin: {
    me: '/admin/me',
    dashboard: '/admin/dashboard',
    profile: '/admin/profile',
    projects: {
      list: '/admin/projects',
      detail: (projectId: string) => `/admin/projects/${id(projectId)}`,
      publish: (projectId: string) => `/admin/projects/${id(projectId)}/publish`,
      unpublish: (projectId: string) => `/admin/projects/${id(projectId)}/unpublish`,
      archive: (projectId: string) => `/admin/projects/${id(projectId)}/archive`,
    },
    experience: { list: '/admin/experience', detail: (recordId: string) => `/admin/experience/${id(recordId)}` },
    education: { list: '/admin/education', detail: (recordId: string) => `/admin/education/${id(recordId)}` },
    skills: { list: '/admin/skills', detail: (skillId: string) => `/admin/skills/${id(skillId)}` },
    technologies: { list: '/admin/technologies', detail: (techId: string) => `/admin/technologies/${id(techId)}` },
    contactMessages: {
      list: '/admin/contact-messages',
      detail: (messageId: string) => `/admin/contact-messages/${id(messageId)}`,
    },
    media: { list: '/admin/media', detail: (mediaId: string) => `/admin/media/${id(mediaId)}` },
  },
} as const;
