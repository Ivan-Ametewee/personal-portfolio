import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { DemoDefinition } from '@/features/demos/demo.types';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const loads = { sample: 0 };

vi.mock('@/features/demos/demo-registry', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/demos/demo-registry')>();
  const demos: DemoDefinition[] = [
    {
      slug: 'sample',
      name: 'Sample',
      description: 'Shows a sample workflow.',
      projectSlug: 'sample-project',
      simulationLabel: 'Nothing here is real.',
      availability: 'available',
      load: async () => {
        loads.sample += 1;
        return { default: () => <p>Sample simulation running</p> };
      },
    },
    { slug: 'broken', name: 'Broken', description: 'Fails to load.', projectSlug: 'broken-project', simulationLabel: 'x', availability: 'available', load: () => Promise.reject(new Error('chunk failed')) },
    {
      slug: 'crashing',
      name: 'Crashing',
      description: 'Throws while rendering.',
      projectSlug: 'crashing-project',
      simulationLabel: 'x',
      availability: 'available',
      load: async () => ({
        default: () => {
          throw new Error('boom');
        },
      }),
    },
  ];
  return { ...actual, demos, findDemo: (slug: string | undefined) => demos.find((d) => d.slug === slug) as never };
});

describe('demo routing', () => {
  it('loads a demo inside the shared layout with a simulation notice and a way back', async () => {
    stubApi();
    renderRoute('/demos/sample');
    expect(await screen.findByText('Sample simulation running')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Sample demo' })).toBeTruthy();
    expect(screen.getByRole('note').textContent).toContain('Simulated data. Nothing here is real.');
    expect(screen.getByRole('link', { name: 'Back to the Sample project' }).getAttribute('href')).toBe('/projects/sample-project');
    expect(document.title).toContain('Sample demo');
  });

  it('loads demo code only when the demo is opened', async () => {
    stubApi();
    const before = loads.sample;
    renderRoute('/');
    await screen.findAllByRole('heading', { level: 1 });
    expect(loads.sample).toBe(before);
  });

  it.each(['broken', 'crashing'])('explains when the %s demo cannot run', async (slug) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    stubApi();
    renderRoute(`/demos/${slug}`);
    expect((await screen.findByRole('alert')).textContent).toContain('The demo could not load');
    expect(screen.getByRole('link', { name: 'project case study' }).getAttribute('href')).toBe(`/projects/${slug}-project`);
  });

  it('shows a friendly not-found page for unknown demos', async () => {
    stubApi();
    renderRoute('/demos/does-not-exist');
    expect(await screen.findByRole('heading', { level: 1, name: 'Demo not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse projects' }).getAttribute('href')).toBe('/projects');
  });
});
