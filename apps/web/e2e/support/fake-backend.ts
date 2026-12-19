import type { Page, Route } from '@playwright/test';
import { E2E_API_ORIGIN, E2E_SUPABASE_ORIGIN } from './origins';

export const ADMIN_EMAIL = 'admin@e2e.test';
export const ADMIN_PASSWORD = 'e2e-password';

type Category = { id: string; name: string; slug: string; description: null };
type Technology = { id: string; name: string; slug: string; category: string };
type Project = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  overview: string;
  problemStatement: string | null;
  solution: string | null;
  contribution: string | null;
  categoryId: string | null;
  status: string;
  projectType: string;
  featured: boolean;
  published: boolean;
  publishedAt: string | null;
  startDate: string | null;
  endDate: string | null;
  repositoryUrl: string | null;
  liveUrl: string | null;
  technologyIds: string[];
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};
type Message = {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  source: string | null;
  createdAt: string;
  updatedAt: string;
};

const NOW = '2026-12-01T09:00:00.000Z';
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
};
const PROJECT_FIELDS = [
  'title',
  'slug',
  'shortDescription',
  'overview',
  'problemStatement',
  'solution',
  'contribution',
  'categoryId',
  'status',
  'projectType',
  'featured',
  'startDate',
  'endDate',
  'repositoryUrl',
  'liveUrl',
  'technologyIds',
] as const;

const base64url = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

/**
 * In-memory stand-in for the portfolio API and Supabase Auth. Each test gets a fresh instance, and
 * `requests` records every call so tests can check what was sent.
 */
export class FakeBackend {
  readonly requests: { method: string; path: string; body: unknown }[] = [];
  private nextId = 1;
  private token: string | null = null;

  readonly categories: Category[] = [
    { id: 'cat-se', name: 'Software Engineering', slug: 'software-engineering', description: null },
    { id: 'cat-net', name: 'Networking', slug: 'networking', description: null },
  ];
  readonly technologies: Technology[] = [
    { id: 'tech-ts', name: 'TypeScript', slug: 'typescript', category: 'PROGRAMMING_LANGUAGE' },
    { id: 'tech-react', name: 'React', slug: 'react', category: 'FRONTEND' },
  ];
  readonly projects: Project[] = [
    {
      id: 'proj-seed',
      title: 'Fault Code Reader',
      slug: 'fault-code-reader',
      shortDescription: 'Reads vehicle fault codes and explains them in plain language.',
      overview: 'A diagnostic companion app.\n\nIt connects to a vehicle adapter and explains fault codes.',
      problemStatement: 'Drivers cannot interpret fault codes.',
      solution: null,
      contribution: null,
      categoryId: 'cat-se',
      status: 'PROTOTYPE',
      projectType: 'PERSONAL',
      featured: true,
      published: true,
      publishedAt: NOW,
      startDate: '2025-01-01',
      endDate: null,
      repositoryUrl: null,
      liveUrl: null,
      technologyIds: ['tech-ts', 'tech-react'],
      displayOrder: 0,
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];
  readonly messages: Message[] = [
    {
      id: 'msg-seed',
      fullName: 'Kwame Visitor',
      email: 'kwame@example.test',
      subject: 'Question about the fault code reader',
      message: 'Does the reader work with older vehicles?',
      status: 'UNREAD',
      source: 'contact-form',
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  async install(page: Page) {
    await page.route(`${E2E_API_ORIGIN}/**`, (route) => this.handleApi(route));
    await page.route(`${E2E_SUPABASE_ORIGIN}/**`, (route) => this.handleAuth(route));
  }

  private id(prefix: string) {
    return `${prefix}-${this.nextId++}`;
  }

  private reply(route: Route, status: number, body?: unknown) {
    return route.fulfill({ status, headers: { ...CORS, 'content-type': 'application/json' }, body: body === undefined ? '' : JSON.stringify(body) });
  }

  private ok(route: Route, data: unknown, status = 200) {
    return this.reply(route, status, { success: true, data });
  }

  private fail(route: Route, status: number, code: string, message: string) {
    return this.reply(route, status, { success: false, error: { code, message, requestId: 'req-e2e' } });
  }

  // --- Supabase Auth -------------------------------------------------------------------------------

  private async handleAuth(route: Route) {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const url = new URL(request.url());
    if (url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') {
      const { email, password } = request.postDataJSON() as { email: string; password: string };
      if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        return this.reply(route, 400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
      }
      const expiresAt = Math.floor(Date.now() / 1000) + 3600;
      const user = {
        id: 'admin-e2e',
        aud: 'authenticated',
        role: 'authenticated',
        email,
        app_metadata: { provider: 'email' },
        user_metadata: {},
        created_at: NOW,
      };
      this.token = `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url({ sub: user.id, email, aud: 'authenticated', role: 'authenticated', exp: expiresAt })}.e2e`;
      return this.reply(route, 200, {
        access_token: this.token,
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: expiresAt,
        refresh_token: 'refresh-e2e',
        user,
      });
    }
    if (url.pathname === '/auth/v1/logout') {
      this.token = null;
      return route.fulfill({ status: 204, headers: CORS });
    }
    return this.reply(route, 404, { code: 404, error_code: 'not_found', msg: 'Not handled by the e2e fake' });
  }

  // --- Portfolio API -------------------------------------------------------------------------------

  private async handleApi(route: Route) {
    const request = route.request();
    const method = request.method();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const url = new URL(request.url());
    if (url.pathname === COVER_PATH) return route.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'image/svg+xml' }, body: COVER_SVG });
    const path = url.pathname.replace(/^\/api\/v1/, '');
    const body = request.postData() ? request.postDataJSON() : undefined;
    this.requests.push({ method, path, body });

    if (path.startsWith('/admin')) {
      if (!this.token || request.headers()['authorization'] !== `Bearer ${this.token}`)
        return this.fail(route, 401, 'UNAUTHORIZED', 'Sign in to continue.');
      return this.handleAdmin(route, method, path, url, body);
    }

    const published = () => this.projects.filter((p) => p.published && p.status !== 'ARCHIVED');
    const detail = path.match(/^\/projects\/([^/]+)$/);
    if (method === 'GET' && path === '/profile') return this.ok(route, PROFILE);
    if (method === 'GET' && path === '/projects') {
      const category = url.searchParams.get('category');
      const items = published().filter((p) => !category || this.category(p)?.slug === category);
      return this.ok(route, { items: items.map((p) => this.summary(p)) });
    }
    if (method === 'GET' && path === '/projects/featured')
      return this.ok(route, {
        items: published()
          .filter((p) => p.featured)
          .map((p) => this.summary(p)),
      });
    if (method === 'GET' && detail && detail[1] !== 'featured') {
      const project = published().find((p) => p.slug === detail[1]);
      return project ? this.ok(route, this.detail(project)) : this.fail(route, 404, 'NOT_FOUND', 'Project not found.');
    }
    if (method === 'GET' && path === '/project-categories') return this.ok(route, { items: this.categories });
    if (method === 'GET' && path === '/technologies') return this.ok(route, { items: this.technologies });
    if (method === 'GET' && ['/experience', '/education', '/skill-categories', '/skills'].includes(path)) return this.ok(route, { items: [] });
    if (method === 'POST' && path === '/contact-messages') {
      const input = body as Pick<Message, 'fullName' | 'email' | 'subject' | 'message'>;
      const message: Message = {
        id: this.id('msg'),
        ...input,
        status: 'UNREAD',
        source: 'contact-form',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.messages.unshift(message);
      return this.ok(route, { id: message.id, createdAt: message.createdAt }, 201);
    }
    return this.fail(route, 404, 'NOT_FOUND', `No e2e route for ${method} ${path}`);
  }

  private handleAdmin(route: Route, method: string, path: string, url: URL, body: unknown) {
    const projectMatch = path.match(/^\/admin\/projects\/([^/]+)(?:\/(publish|unpublish|archive))?$/);
    const messageMatch = path.match(/^\/admin\/contact-messages\/([^/]+)$/);

    if (method === 'GET' && path === '/admin/me') return this.ok(route, { id: 'admin-e2e', email: ADMIN_EMAIL, role: 'ADMIN', active: true });
    if (method === 'GET' && path === '/admin/dashboard') {
      const published = this.projects.filter((p) => p.published).length;
      return this.ok(route, {
        projects: { total: this.projects.length, published, drafts: this.projects.length - published },
        contactMessages: { total: this.messages.length, unread: this.messages.filter((m) => m.status === 'UNREAD').length },
        experienceRecords: 0,
        educationRecords: 0,
      });
    }
    if (method === 'GET' && path === '/admin/profile') return this.ok(route, ADMIN_PROFILE);
    if (method === 'GET' && path === '/admin/projects') return this.ok(route, { items: this.projects.map((p) => this.adminListItem(p)) });
    if (method === 'POST' && path === '/admin/projects') {
      const input = body as Record<string, unknown>;
      if (this.projects.some((p) => p.slug === input.slug)) return this.fail(route, 409, 'CONFLICT', 'A project with this slug already exists.');
      const now = new Date().toISOString();
      const project: Project = {
        ...(Object.fromEntries(PROJECT_FIELDS.map((f) => [f, input[f] ?? null])) as unknown as Project),
        id: this.id('proj'),
        published: input.published === true,
        publishedAt: input.published === true ? now : null,
        displayOrder: this.projects.length,
        createdAt: now,
        updatedAt: now,
      };
      this.projects.push(project);
      return this.ok(route, this.adminProject(project), 201);
    }
    if (projectMatch) {
      const project = this.projects.find((p) => p.id === projectMatch[1]);
      if (!project) return this.fail(route, 404, 'NOT_FOUND', 'Project not found.');
      const action = projectMatch[2];
      if (method === 'GET' && !action) return this.ok(route, this.adminProject(project));
      if (method === 'PATCH' && !action) {
        for (const [key, value] of Object.entries(body as object))
          if ((PROJECT_FIELDS as readonly string[]).includes(key)) Object.assign(project, { [key]: value });
        project.updatedAt = new Date().toISOString();
        return this.ok(route, this.adminProject(project));
      }
      if (method === 'POST' && action) {
        project.published = action === 'publish';
        project.publishedAt = action === 'publish' ? new Date().toISOString() : project.publishedAt;
        if (action === 'archive') project.status = 'ARCHIVED';
        return this.ok(route, this.adminProject(project));
      }
    }
    if (method === 'GET' && path === '/admin/contact-messages') {
      const status = url.searchParams.get('status');
      return this.ok(route, { items: this.messages.filter((m) => !status || m.status === status) });
    }
    if (messageMatch) {
      const message = this.messages.find((m) => m.id === messageMatch[1]);
      if (!message) return this.fail(route, 404, 'NOT_FOUND', 'Message not found.');
      if (method === 'GET') return this.ok(route, message);
      if (method === 'PATCH') {
        Object.assign(message, { status: (body as { status: string }).status, updatedAt: new Date().toISOString() });
        return this.ok(route, message);
      }
    }
    if (method === 'GET') return this.ok(route, { items: [] });
    return this.fail(route, 404, 'NOT_FOUND', `No e2e route for ${method} ${path}`);
  }

  // --- Response shapes -----------------------------------------------------------------------------

  private category(p: Project) {
    return this.categories.find((c) => c.id === p.categoryId) ?? null;
  }

  private techs(p: Project) {
    return this.technologies.filter((t) => p.technologyIds.includes(t.id));
  }

  private summary(p: Project) {
    const category = this.category(p);
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      shortDescription: p.shortDescription,
      category: category && { name: category.name, slug: category.slug },
      status: p.status,
      featured: p.featured,
      coverImage: p.id === 'proj-seed' ? { url: COVER_URL, altText: 'Fault code reader on a phone' } : null,
      technologies: this.techs(p).map(({ name, slug }) => ({ name, slug })),
      startDate: p.startDate,
      endDate: p.endDate,
    };
  }

  private detail(p: Project) {
    const { coverImage: _cover, ...summary } = this.summary(p);
    return {
      ...summary,
      overview: p.overview,
      problemStatement: p.problemStatement,
      objectives: [],
      solution: p.solution,
      contribution: p.contribution,
      architecture: null,
      implementationDetails: null,
      challenges: [],
      lessonsLearned: [],
      projectType: p.projectType,
      technologies: this.techs(p).map(({ name, slug, category }) => ({ name, slug, category })),
      features: [],
      media: [],
      demo: null,
      repositoryUrl: p.repositoryUrl,
      liveUrl: p.liveUrl,
      publishedAt: p.publishedAt,
    };
  }

  private adminListItem(p: Project) {
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      shortDescription: p.shortDescription,
      category: this.category(p) && { id: this.category(p)!.id, name: this.category(p)!.name, slug: this.category(p)!.slug },
      status: p.status,
      projectType: p.projectType,
      featured: p.featured,
      published: p.published,
      displayOrder: p.displayOrder,
      publishedAt: p.publishedAt,
      updatedAt: p.updatedAt,
    };
  }

  private adminProject(p: Project) {
    return {
      ...this.adminListItem(p),
      overview: p.overview,
      problemStatement: p.problemStatement,
      objectives: [],
      solution: p.solution,
      contribution: p.contribution,
      architecture: null,
      implementationDetails: null,
      challenges: [],
      lessonsLearned: [],
      demoType: 'NONE',
      demoPath: null,
      repositoryUrl: p.repositoryUrl,
      liveUrl: p.liveUrl,
      startDate: p.startDate,
      endDate: p.endDate,
      technologies: this.techs(p).map(({ id, name, slug }) => ({ id, name, slug })),
      features: [],
      createdAt: p.createdAt,
    };
  }
}

/** A cover image far wider than any viewport, to check that images scale down. */
const COVER_PATH = '/media/cover.svg';
const COVER_URL = `${E2E_API_ORIGIN}${COVER_PATH}`;
const COVER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1000"><rect width="2000" height="1000" fill="#00666c"/></svg>';

const ADMIN_PROFILE = {
  id: 'profile-e2e',
  fullName: 'Sample Portfolio Owner',
  headline: 'Software and network engineer',
  biography: 'Builds practical software.',
  email: 'owner@example.test',
  location: 'Accra, Ghana',
  githubUrl: null,
  linkedinUrl: null,
  websiteUrl: null,
  createdAt: NOW,
  updatedAt: NOW,
};

const PROFILE = {
  id: 'profile-e2e',
  fullName: 'Sample Portfolio Owner',
  headline: 'Software and network engineer',
  biography: 'Builds practical software.',
  location: 'Accra, Ghana',
  email: 'owner@example.test',
  profileImage: null,
  socialLinks: { github: null, linkedin: null, website: null },
};
