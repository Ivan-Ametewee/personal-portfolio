import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { queryKeys } from '@/lib/query-keys';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const ID = '0b7c3f0e-1111-4c4c-9a9a-123456789abc';
const BASE: Record<string, unknown> & { published: boolean } = {
  id: ID,
  title: 'AutoDoc',
  slug: 'autodoc',
  shortDescription: 'Diagnostics.',
  overview: 'Overview.',
  problemStatement: null,
  objectives: [],
  solution: null,
  contribution: 'All of it.',
  architecture: null,
  implementationDetails: null,
  challenges: [],
  lessonsLearned: [],
  category: { id: 'cat-1', name: 'Software Engineering', slug: 'software-engineering' },
  status: 'PROTOTYPE',
  projectType: 'PERSONAL',
  demoType: 'NONE',
  demoPath: null,
  repositoryUrl: null,
  liveUrl: null,
  featured: false,
  published: false,
  displayOrder: 0,
  startDate: null,
  endDate: null,
  technologies: [],
  features: [],
  publishedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
const path = `/admin/projects/${ID}`;
const section = () => screen.getByRole('region', { name: 'Publication' });

function stubProject(initial = BASE, publishReply?: object) {
  let project = initial;
  const calls: string[] = [];
  const spy = stubApi({
    [path]: () => ({ status: 200, data: project }),
    [`${path}/publish`]: () => {
      calls.push('publish');
      if (publishReply) return publishReply as never;
      project = { ...project, published: true, publishedAt: '2026-02-01T00:00:00.000Z' };
      return { status: 200, data: project };
    },
    [`${path}/unpublish`]: () => {
      calls.push('unpublish');
      project = { ...project, published: false, publishedAt: null };
      return { status: 200, data: project };
    },
  });
  return { spy, calls };
}

describe('project publication controls', () => {
  it('publishes a draft through the publish endpoint and shows the new state', async () => {
    const { calls } = stubProject();
    const { queryClient } = renderRoute(`${path}/edit`, { session: fakeSession() });
    queryClient.setQueryData(queryKeys.projects.list({}), { pages: [], pageParams: [] });
    expect((await screen.findByRole('region', { name: 'Publication' })).textContent).toContain('Draft: hidden from visitors.');
    fireEvent.click(within(section()).getByRole('button', { name: 'Publish' }));
    await waitFor(() => expect(section().textContent).toContain('Published: visible in the public catalogue.'));
    expect(calls).toEqual(['publish']);
    expect(within(section()).getByRole('button', { name: 'Unpublish' })).toBeTruthy();
    // The public catalogue is refetched, so visitors see the change.
    expect(queryClient.getQueryState(queryKeys.projects.list({}))?.isInvalidated).toBe(true);
  });

  it('unpublishes through the unpublish endpoint', async () => {
    const { calls } = stubProject({ ...BASE, published: true });
    renderRoute(`${path}/edit`, { session: fakeSession() });
    fireEvent.click(await within(await screen.findByRole('region', { name: 'Publication' })).findByRole('button', { name: 'Unpublish' }));
    await waitFor(() => expect(section().textContent).toContain('Draft: hidden from visitors.'));
    expect(calls).toEqual(['unpublish']);
  });

  it('lists the reasons when publishing is refused', async () => {
    stubProject(
      { ...BASE, contribution: null },
      {
        status: 400,
        body: {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Not publishable.',
            details: [{ field: 'contribution', message: 'A contribution description is required to publish.' }],
            requestId: 'r',
          },
        },
      },
    );
    renderRoute(`${path}/edit`, { session: fakeSession() });
    fireEvent.click(await within(await screen.findByRole('region', { name: 'Publication' })).findByRole('button', { name: 'Publish' }));
    const alert = await within(section()).findByRole('alert');
    expect(alert.textContent).toContain('The project was not published.');
    expect(alert.textContent).toContain('A contribution description is required to publish.');
    expect(section().textContent).toContain('Draft: hidden from visitors.');
  });
});
