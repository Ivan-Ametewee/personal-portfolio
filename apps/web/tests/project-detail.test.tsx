import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PROJECT_SUMMARY, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const { coverImage: _c, technologies: _t, ...summary } = PROJECT_SUMMARY;

const FULL = {
  ...summary,
  status: 'PROTOTYPE',
  startDate: '2024-02-01',
  endDate: '2024-06-30',
  overview: 'An overview.\n\nA second overview paragraph.',
  problemStatement: 'Mechanics guess at fault codes.',
  objectives: ['Read codes', 'Explain codes'],
  solution: 'A dashboard that explains codes.',
  contribution: 'I built the whole thing.',
  architecture: 'Client and API.',
  implementationDetails: null,
  challenges: ['Noisy data'],
  lessonsLearned: [],
  projectType: 'ACADEMIC',
  technologies: [
    { name: 'TypeScript', slug: 'typescript', category: 'PROGRAMMING_LANGUAGE' },
    { name: 'React', slug: 'react', category: 'FRONTEND' },
    { name: 'Vite', slug: 'vite', category: 'FRONTEND' },
  ],
  features: [
    { title: 'Second', description: null, displayOrder: 2 },
    { title: 'First', description: 'Comes first.', displayOrder: 1 },
  ],
  media: [
    { url: 'https://cdn.test/1.webp', altText: 'Main screen', caption: 'The main screen' },
    { url: 'https://cdn.test/2.webp', altText: 'Settings', caption: null },
  ],
  demo: { enabled: true, type: 'INTERACTIVE', path: '/demos/autodoc' },
  repositoryUrl: 'https://github.com/ada/autodoc',
  liveUrl: null,
  publishedAt: '2026-01-01T00:00:00.000Z',
};

const MINIMAL = {
  ...FULL,
  problemStatement: null,
  objectives: [],
  solution: null,
  contribution: null,
  architecture: null,
  challenges: [],
  technologies: [],
  features: [],
  media: [],
  demo: null,
  repositoryUrl: null,
  liveUrl: null,
  startDate: null,
  endDate: null,
};

const detailPath = `/projects/${PROJECT_SUMMARY.slug}`;

describe('project detail page', () => {
  it('loads the project by slug and shows status, type and dates', async () => {
    const fetchSpy = stubApi({ [detailPath]: { status: 200, data: FULL } });
    renderRoute(detailPath);
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe(PROJECT_SUMMARY.title);
    expect(fetchSpy.mock.calls.some(([url]) => String(url).endsWith(`/api/v1${detailPath}`))).toBe(true);
    const header = screen.getByRole('heading', { level: 1 }).closest('header')!;
    expect(within(header).getByText('Prototype')).toBeTruthy();
    expect(within(header).getByText('Academic project')).toBeTruthy();
    expect(within(header).getByText('Feb 2024 – Jun 2024')).toBeTruthy();
  });

  it('renders every provided section, in order, and skips empty ones', async () => {
    stubApi({ [detailPath]: { status: 200, data: FULL } });
    renderRoute(detailPath);
    await screen.findByRole('heading', { level: 1 });
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      'Overview',
      'Problem',
      'Objectives',
      'Solution',
      'My contribution',
      'Features',
      'Architecture',
      'Challenges',
      'Technologies',
      'Screenshots',
    ]);
    expect(screen.getByText('A second overview paragraph.')).toBeTruthy();
    const features = within(screen.getByRole('region', { name: 'Features' }))
      .getAllByRole('term')
      .map((t) => t.textContent);
    expect(features).toEqual(['First', 'Second']);
    const tech = screen.getByRole('complementary', { name: 'Technologies' });
    expect(tech.textContent).toContain('Frontend');
    expect(tech.textContent).toContain('React, Vite');
  });

  it('shows the repository link, and images with alt text', async () => {
    stubApi({ [detailPath]: { status: 200, data: FULL } });
    renderRoute(detailPath);
    const repo = await screen.findByRole('link', { name: /View source code/ });
    expect(repo.getAttribute('href')).toBe('https://github.com/ada/autodoc');
    expect(repo.getAttribute('rel')).toBe('noopener noreferrer');
    expect(screen.queryByRole('link', { name: /Visit live site/ })).toBeNull();
    expect(screen.getByRole('img', { name: 'Main screen' })).toBeTruthy();
    expect(screen.getByText('The main screen')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Settings' }).getAttribute('loading')).toBe('lazy');
  });

  it('hides optional sections and links when unavailable', async () => {
    stubApi({ [detailPath]: { status: 200, data: MINIMAL } });
    renderRoute(detailPath);
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Overview']);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('link', { name: /demo|source|live/i })).toBeNull();
  });

  it('does not link to a demo path that is not registered', async () => {
    stubApi({ [detailPath]: { status: 200, data: { ...MINIMAL, demo: { enabled: true, type: 'INTERACTIVE', path: '/demos/not-a-demo' } } } });
    renderRoute(detailPath);
    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByRole('link', { name: 'Open interactive demo' })).toBeNull();
  });

  it('never links to unsafe or external demo and project URLs', async () => {
    stubApi({
      [detailPath]: {
        status: 200,
        data: {
          ...MINIMAL,
          demo: { enabled: true, type: 'INTERACTIVE', path: '//evil.test/x' },
          repositoryUrl: 'javascript:alert(1)',
          liveUrl: 'ftp://x.test',
        },
      },
    });
    renderRoute(detailPath);
    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByRole('link', { name: /demo|source|live/i })).toBeNull();
  });

  it('shows a not-found page for unknown projects', async () => {
    stubApi();
    renderRoute('/projects/does-not-exist');
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toBe('Project not found');
    expect(screen.getByRole('link', { name: 'Browse all projects' }).getAttribute('href')).toBe('/projects');
  });

  it('shows an error with retry for other failures', async () => {
    stubApi({ [detailPath]: { status: 500 } });
    renderRoute(detailPath);
    expect((await screen.findByRole('alert')).textContent).toContain('The project could not be loaded');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });
});
