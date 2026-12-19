import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const ID = '0b7c3f0e-1111-4c4c-9a9a-123456789abc';
const PROJECT = {
  id: ID,
  title: 'AutoDoc',
  slug: 'autodoc',
  shortDescription: 'Vehicle diagnostics.',
  overview: 'Reads fault codes.',
  problemStatement: null,
  objectives: ['Keep me'],
  solution: 'A dashboard.',
  contribution: null,
  architecture: null,
  implementationDetails: null,
  challenges: [],
  lessonsLearned: [],
  category: { id: 'cat-1', name: 'Software Engineering', slug: 'software-engineering' },
  status: 'PROTOTYPE',
  projectType: 'ACADEMIC',
  demoType: 'NONE',
  demoPath: null,
  repositoryUrl: 'https://github.com/ada/autodoc',
  liveUrl: null,
  featured: true,
  published: true,
  displayOrder: 1,
  startDate: '2024-02-01',
  endDate: null,
  technologies: [{ id: 'tech-ts', name: 'TypeScript', slug: 'typescript' }],
  features: [],
  publishedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};
const path = `/admin/projects/${ID}`;
const patches = (spy: ReturnType<typeof stubApi>) => spy.mock.calls.filter(([, init]) => init?.method === 'PATCH');

describe('edit project', () => {
  it('loads existing values and shows publication state', async () => {
    stubApi({ [path]: { status: 200, data: PROJECT } });
    renderRoute(`${path}/edit`, { session: fakeSession() });
    expect(((await screen.findByLabelText('Title')) as HTMLInputElement).value).toBe('AutoDoc');
    expect((screen.getByLabelText('Solution (optional)') as HTMLTextAreaElement).value).toBe('A dashboard.');
    expect((screen.getByLabelText('Repository URL (optional)') as HTMLInputElement).value).toBe('https://github.com/ada/autodoc');
    expect((screen.getByLabelText('Start date (optional)') as HTMLInputElement).value).toBe('2024-02-01');
    expect(screen.getByText('Published')).toBeTruthy();
  });

  it('sends only changed fields and shows the update in the refreshed list', async () => {
    let saved = PROJECT;
    const spy = stubApi({
      [path]: (_url, init) => {
        if (init?.method === 'PATCH') saved = { ...saved, ...JSON.parse(String(init.body)) };
        return { status: 200, data: saved };
      },
      '/admin/projects': () => ({ status: 200, data: { items: [{ ...saved, shortDescription: saved.shortDescription }] } }),
    });
    const { router } = renderRoute(`${path}/edit`, { session: fakeSession() });
    fireEvent.change(await screen.findByLabelText('Title'), { target: { value: 'AutoDoc Pro' } });
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'COMPLETED' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect((await screen.findByRole('status')).textContent).toBe('Saved changes to “AutoDoc Pro”.');
    expect(router.state.location.pathname).toBe('/admin/projects');
    expect(JSON.parse(String(patches(spy)[0]![1]!.body))).toEqual({ title: 'AutoDoc Pro', status: 'COMPLETED' });
    expect(await screen.findByRole('rowheader', { name: /AutoDoc Pro/ })).toBeTruthy();
    expect(screen.getByText('Completed')).toBeTruthy();
  });

  it('does not call the API when nothing changed', async () => {
    const spy = stubApi({ [path]: { status: 200, data: PROJECT } });
    renderRoute(`${path}/edit`, { session: fakeSession() });
    await screen.findByLabelText('Title');
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toBe('No changes to save.');
    expect(patches(spy)).toHaveLength(0);
  });

  it('shows API errors without leaving the form', async () => {
    stubApi({
      [path]: (_url, init) =>
        init?.method === 'PATCH'
          ? {
              status: 400,
              body: {
                success: false,
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'Invalid',
                  details: [{ field: 'liveUrl', message: 'Live URL is unreachable.' }],
                  requestId: 'r',
                },
              },
            }
          : { status: 200, data: PROJECT },
    });
    const { router } = renderRoute(`${path}/edit`, { session: fakeSession() });
    fireEvent.change(await screen.findByLabelText('Live URL (optional)'), { target: { value: 'https://autodoc.example' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Live URL is unreachable.')).toBeTruthy();
    await waitFor(() => expect(router.state.location.pathname).toBe(`${path}/edit`));
  });

  it('explains when the project does not exist', async () => {
    stubApi();
    renderRoute(`${path}/edit`, { session: fakeSession() });
    expect((await screen.findByRole('alert')).textContent).toContain('This project does not exist');
    expect(screen.queryByLabelText('Title')).toBeNull();
  });
});
