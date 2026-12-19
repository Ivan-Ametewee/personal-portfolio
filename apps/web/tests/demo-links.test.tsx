import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { DemoDefinition } from '@/features/demos/demo.types';
import { createDemoLookup, demos as realDemos } from '@/features/demos/demo-registry';
import { PROJECT_SUMMARY, stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const load = async () => ({ default: () => null });
const FIXTURES: DemoDefinition[] = [
  { slug: 'alpha', name: 'Alpha', description: 'd', projectSlug: 'alpha-project', simulationLabel: 's', availability: 'available', load },
  { slug: 'beta', name: 'Beta', description: 'd', projectSlug: 'beta-project', simulationLabel: 's', availability: 'coming-soon' },
];

vi.mock('@/features/demos/demo-registry', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/demos/demo-registry')>();
  const list: DemoDefinition[] = [
    {
      slug: 'linked',
      name: 'Linked',
      description: 'd',
      projectSlug: 'diagnostics-dashboard',
      simulationLabel: 's',
      availability: 'available',
      load: async () => ({ default: () => null }),
    },
  ];
  return { ...actual, ...actual.createDemoLookup(list) };
});

const project = (slug: string, demo: { type: string; path: string | null } | null = null) => ({ slug, demo });

describe('demo lookup', () => {
  const { findDemo, demoForProject } = createDemoLookup(FIXTURES);

  it('finds only available demos by slug', () => {
    expect(findDemo('alpha')?.name).toBe('Alpha');
    expect(findDemo('beta')).toBeUndefined();
    expect(findDemo('missing')).toBeUndefined();
    expect(findDemo(undefined)).toBeUndefined();
  });

  it('links a project to its registered demo, or to the demo its stored path names', () => {
    expect(demoForProject(project('alpha-project'))?.slug).toBe('alpha');
    expect(demoForProject(project('other', { type: 'INTERACTIVE', path: '/demos/alpha' }))?.slug).toBe('alpha');
  });

  it('never links to demos that are not available or do not exist', () => {
    expect(demoForProject(project('beta-project'))).toBeUndefined();
    expect(demoForProject(project('other', { type: 'INTERACTIVE', path: '/demos/beta' }))).toBeUndefined();
    expect(demoForProject(project('other', { type: 'INTERACTIVE', path: '/demos/nope' }))).toBeUndefined();
    expect(demoForProject(project('other', { type: 'VIDEO', path: '/demos/alpha' }))).toBeUndefined();
  });

  it('the real registry has unique slugs and typed metadata for every demo', () => {
    const slugs = realDemos.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const demo of realDemos) {
      expect(demo.name && demo.description && demo.projectSlug && demo.simulationLabel).toBeTruthy();
      expect(demo.availability === 'available' ? typeof demo.load : 'none').toBe(demo.availability === 'available' ? 'function' : 'none');
    }
  });
});

describe('project page demo link', () => {
  it('links to the available demo registered for the project', async () => {
    const { coverImage: _c, technologies: _t, ...summary } = PROJECT_SUMMARY;
    const detail = {
      ...summary,
      status: 'COMPLETED',
      projectType: 'PERSONAL',
      lessonsLearned: [],
      startDate: null,
      endDate: null,
      overview: 'Overview.',
      problemStatement: null,
      objectives: [],
      solution: null,
      contribution: null,
      architecture: null,
      implementationDetails: null,
      challenges: [],
      technologies: [],
      features: [],
      media: [],
      demo: null,
      repositoryUrl: null,
      liveUrl: null,
      publishedAt: '2026-01-01T00:00:00.000Z',
    };
    stubApi({ [`/projects/${PROJECT_SUMMARY.slug}`]: { status: 200, data: detail } });
    renderRoute(`/projects/${PROJECT_SUMMARY.slug}`);
    expect((await screen.findByRole('link', { name: 'Open interactive demo' })).getAttribute('href')).toBe('/demos/linked');
  });
});
