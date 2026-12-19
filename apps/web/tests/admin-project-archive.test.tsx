import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { queryKeys } from '@/lib/query-keys';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const ID = '0b7c3f0e-1111-4c4c-9a9a-123456789abc';
const BASE: Record<string, unknown> & { status: string; published: boolean } = {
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
  status: 'COMPLETED',
  projectType: 'PERSONAL',
  demoType: 'NONE',
  demoPath: null,
  repositoryUrl: null,
  liveUrl: null,
  featured: false,
  published: true,
  displayOrder: 0,
  startDate: null,
  endDate: null,
  technologies: [],
  features: [],
  publishedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
const path = `/admin/projects/${ID}`;
const section = () => screen.getByRole('region', { name: 'Publication' });

function stubProject(project = BASE) {
  const calls: string[] = [];
  const spy = stubApi({
    [path]: (_url, init) => {
      if (init?.method === 'PATCH') {
        calls.push(`patch ${String(init.body)}`);
        project = { ...project, ...JSON.parse(String(init.body)) };
      }
      return { status: 200, data: project };
    },
    [`${path}/archive`]: () => {
      calls.push('archive');
      project = { ...project, status: 'ARCHIVED', published: false, publishedAt: null };
      return { status: 200, data: project };
    },
  });
  return { spy, calls };
}

describe('project archiving', () => {
  it('asks for confirmation, archives through the archive endpoint and shows the archived state', async () => {
    const { calls } = stubProject();
    const { queryClient } = renderRoute(`${path}/edit`, { session: fakeSession() });
    queryClient.setQueryData(queryKeys.projects.list({}), { pages: [], pageParams: [] });
    fireEvent.click(await within(await screen.findByRole('region', { name: 'Publication' })).findByRole('button', { name: 'Archive' }));
    const confirm = within(section()).getByRole('group', { name: 'Confirm archiving' });
    expect(calls).toEqual([]);
    fireEvent.click(within(confirm).getByRole('button', { name: 'Archive project' }));

    await waitFor(() => expect(section().textContent).toContain('Archived: hidden from visitors.'));
    expect(calls).toEqual(['archive']);
    expect(within(section()).queryByRole('button', { name: /Publish|Archive/ })).toBeNull();
    expect(screen.getAllByText('Archived').length).toBeGreaterThan(0);
    // Archived projects leave the public catalogue on its next fetch.
    expect(queryClient.getQueryState(queryKeys.projects.list({}))?.isInvalidated).toBe(true);
    // The form now reflects the archived status, so saving cannot undo the archive.
    await waitFor(() => expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('ARCHIVED'));
  });

  it('can be cancelled', async () => {
    const { calls } = stubProject();
    renderRoute(`${path}/edit`, { session: fakeSession() });
    fireEvent.click(await within(await screen.findByRole('region', { name: 'Publication' })).findByRole('button', { name: 'Archive' }));
    fireEvent.click(within(section()).getByRole('button', { name: 'Cancel' }));
    expect(within(section()).queryByRole('group', { name: 'Confirm archiving' })).toBeNull();
    expect(calls).toEqual([]);
  });

  it('a later save does not resend the old status', async () => {
    const { calls } = stubProject();
    renderRoute(`${path}/edit`, { session: fakeSession() });
    fireEvent.click(await within(await screen.findByRole('region', { name: 'Publication' })).findByRole('button', { name: 'Archive' }));
    fireEvent.click(within(section()).getByRole('button', { name: 'Archive project' }));
    await waitFor(() => expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('ARCHIVED'));
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'AutoDoc (old)' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(calls).toHaveLength(2));
    expect(calls[1]).toBe('patch {"title":"AutoDoc (old)"}');
  });
});
