import { vi } from 'vitest';

export const ADMIN_ME = { id: 'admin-1', email: 'admin@example.com', role: 'ADMIN', active: true };

export const PROFILE = {
  id: 'profile-1',
  fullName: 'Ada Example',
  headline: 'Software Developer',
  biography: 'I build practical software.\n\nSecond paragraph about my background.',
  location: 'Accra, Ghana',
  email: 'ada@example.com',
  profileImage: null,
  socialLinks: { github: 'https://github.com/ada', linkedin: null, website: null },
};

export const PROJECT_SUMMARY = {
  id: 'project-1',
  title: 'Diagnostics Dashboard',
  slug: 'diagnostics-dashboard',
  shortDescription: 'Reads vehicle fault codes and explains them.',
  category: { name: 'Software Engineering', slug: 'software-engineering' },
  status: 'PROTOTYPE',
  featured: true,
  coverImage: null,
  technologies: [
    { name: 'TypeScript', slug: 'typescript' },
    { name: 'React', slug: 'react' },
    { name: 'Node.js', slug: 'nodejs' },
    { name: 'PostgreSQL', slug: 'postgresql' },
    { name: 'Docker', slug: 'docker' },
  ],
  startDate: null,
  endDate: null,
};

export const EXPERIENCE = [
  {
    id: 'exp-1',
    organization: 'Acme Systems',
    position: 'Software Engineer',
    employmentType: 'EMPLOYMENT',
    location: 'Accra',
    description: null,
    responsibilities: ['Build services.'],
    achievements: [],
    technologies: ['TypeScript'],
    startDate: '2025-11-01',
    endDate: null,
    current: true,
  },
  {
    id: 'exp-2',
    organization: 'Netco',
    position: 'Network Intern',
    employmentType: 'INTERNSHIP',
    location: null,
    description: null,
    responsibilities: [],
    achievements: [],
    technologies: [],
    startDate: '2024-09-01',
    endDate: '2024-11-30',
    current: false,
  },
  {
    id: 'exp-3',
    organization: 'Gov Office',
    position: 'IT Assistant',
    employmentType: 'NATIONAL_SERVICE',
    location: null,
    description: null,
    responsibilities: [],
    achievements: [],
    technologies: [],
    startDate: '2023-01-01',
    endDate: '2023-12-31',
    current: false,
  },
  {
    id: 'exp-4',
    organization: 'Old Job',
    position: 'Helpdesk',
    employmentType: 'CONTRACT',
    location: null,
    description: null,
    responsibilities: [],
    achievements: [],
    technologies: [],
    startDate: '2022-03-01',
    endDate: '2022-03-31',
    current: false,
  },
];

export const EDUCATION = [
  {
    id: 'edu-1',
    institution: 'University of Ghana',
    qualification: 'BSc Computer Engineering',
    specialization: 'Networks',
    grade: 'First Class',
    startDate: '2021-09-01',
    endDate: '2025-07-31',
    description: 'Final project on fault diagnosis.',
  },
  {
    id: 'edu-2',
    institution: 'Accra Academy',
    qualification: 'WASSCE',
    specialization: null,
    grade: null,
    startDate: null,
    endDate: '2020-06-30',
    description: null,
  },
];

export const SKILL_CATEGORIES = [
  {
    id: 'sc-1',
    name: 'Programming Languages',
    description: null,
    skills: [
      { id: 's-1', name: 'TypeScript', description: null, proficiencyLevel: 'HANDS_ON_EXPERIENCE' },
      { id: 's-2', name: 'Python', description: null, proficiencyLevel: 'PROJECT_EXPERIENCE' },
    ],
  },
  {
    id: 'sc-2',
    name: 'Networking and Infrastructure',
    description: null,
    skills: [
      { id: 's-3', name: 'VLANs', description: null, proficiencyLevel: 'WORKING_KNOWLEDGE' },
      { id: 's-4', name: 'Kubernetes', description: null, proficiencyLevel: 'LEARNING' },
    ],
  },
  { id: 'sc-3', name: 'Empty Category', description: null, skills: [] },
];

/** Default success data per API path (without the /api/v1 prefix). */
const DEFAULT_DATA: Record<string, unknown> = {
  '/admin/me': ADMIN_ME,
  '/admin/projects': { items: [] },
  '/admin/experience': { items: [] },
  '/admin/education': { items: [] },
  '/admin/skills': { items: [] },
  '/admin/technologies': { items: [] },
  '/admin/contact-messages': { items: [] },
  '/admin/media': { items: [] },
  '/technologies': {
    items: [
      { id: 'tech-ts', name: 'TypeScript', slug: 'typescript', category: 'PROGRAMMING_LANGUAGE' },
      { id: 'tech-react', name: 'React', slug: 'react', category: 'FRONTEND' },
    ],
  },
  '/admin/dashboard': {
    projects: { total: 7, published: 5, drafts: 2 },
    contactMessages: { total: 4, unread: 3 },
    experienceRecords: 3,
    educationRecords: 1,
  },
  '/profile': PROFILE,
  '/projects/featured': { items: [PROJECT_SUMMARY] },
  '/projects': { items: [PROJECT_SUMMARY] },
  '/project-categories': {
    items: [
      { id: 'cat-1', name: 'Software Engineering', slug: 'software-engineering', description: null },
      { id: 'cat-2', name: 'Networking', slug: 'networking', description: null },
    ],
  },
  '/experience': { items: EXPERIENCE },
  '/education': { items: EDUCATION },
  '/skill-categories': { items: SKILL_CATEGORIES },
};

export type Reply = { status: number; body?: unknown; data?: unknown };
type Handler = Reply | Reply[] | ((url: URL, init?: RequestInit) => Reply);

const ERROR_CODES: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  429: 'RATE_LIMIT_EXCEEDED',
};

function errorBody(status: number) {
  return { success: false, error: { code: ERROR_CODES[status] ?? 'INTERNAL_SERVER_ERROR', message: 'Stubbed error.', requestId: 'req-stub' } };
}

/**
 * Fake API behind fetch. Handlers are keyed by path; a list of replies is used in order, the last one repeating.
 * Paths without a handler use DEFAULT_DATA, or 404.
 */
export function stubApi(handlers: Record<string, Handler> = {}) {
  const queues = new Map<string, Reply[]>();
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const path = url.pathname.replace(/^\/api\/v1/, '');
    const handler = handlers[path];
    let reply: Reply;
    if (typeof handler === 'function') reply = handler(url, init);
    else if (Array.isArray(handler)) {
      if (!queues.has(path)) queues.set(path, [...handler]);
      const queue = queues.get(path)!;
      reply = queue.length > 1 ? queue.shift()! : queue[0]!;
    } else reply = handler ?? (path in DEFAULT_DATA ? { status: 200 } : { status: 404 });

    const payload = reply.body ?? (reply.status < 400 ? { success: true, data: reply.data ?? DEFAULT_DATA[path] } : errorBody(reply.status));
    return new Response(JSON.stringify(payload), { status: reply.status, headers: { 'Content-Type': 'application/json' } });
  });
}

/** Stubs GET /admin/me with the given replies (default: the administrator). */
export function stubAdminMe(...replies: Reply[]) {
  return stubApi({ '/admin/me': replies.length ? replies : [{ status: 200 }] });
}
