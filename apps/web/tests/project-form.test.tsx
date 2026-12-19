import { QueryClient } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers';
import { ProjectForm } from '@/features/admin-projects/components/ProjectForm';
import { EMPTY_PROJECT_FORM, type ProjectFormValues, toCreateProjectBody, toUpdateProjectBody } from '@/features/admin-projects/project-form.schema';
import { ApiError } from '@/lib/api/api-error';
import { slugify } from '@/lib/slugify';
import { createFakeAuth } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';

const EXISTING: ProjectFormValues = {
  ...EMPTY_PROJECT_FORM,
  title: 'AutoDoc',
  slug: 'autodoc',
  shortDescription: 'Vehicle diagnostics.',
  overview: 'Reads fault codes.',
  categoryId: 'cat-1',
  status: 'PROTOTYPE',
  projectType: 'ACADEMIC',
  featured: true,
  published: true,
  startDate: '2024-02-01',
  repositoryUrl: 'https://github.com/ada/autodoc',
  technologyIds: ['tech-ts'],
};

function renderForm(props: Partial<Parameters<typeof ProjectForm>[0]> = {}) {
  stubApi();
  const onSubmit = props.onSubmit ?? vi.fn(async () => {});
  render(
    <AppProviders authClient={createFakeAuth(null).client} queryClient={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ProjectForm mode="create" defaultValues={EMPTY_PROJECT_FORM} submitLabel="Create project" {...props} onSubmit={onSubmit} />
    </AppProviders>,
  );
  return onSubmit as ReturnType<typeof vi.fn>;
}

const input = (label: string) => screen.getByLabelText(label) as HTMLInputElement;
const type = (label: string, value: string) => fireEvent.change(input(label), { target: { value } });

describe('project form', () => {
  it('rejects missing required fields and does not submit', async () => {
    const onSubmit = renderForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }));
    expect(await screen.findByText('Title is required.')).toBeTruthy();
    expect(screen.getByText('Short description is required.')).toBeTruthy();
    expect(screen.getByText('Overview is required.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects bad slugs, URLs and date ranges', async () => {
    const onSubmit = renderForm({ mode: 'edit', defaultValues: EXISTING, submitLabel: 'Save changes' });
    type('Slug', 'Bad Slug!');
    type('Repository URL (optional)', 'ftp://example.com');
    type('Start date (optional)', '2024-05-01');
    type('End date (optional)', '2024-01-01');
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText(/Slug may contain only/)).toBeTruthy();
    expect(screen.getByText('A valid http(s) URL is required.')).toBeTruthy();
    expect(screen.getByText('End date cannot be before the start date.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('creates: fills the slug from the title, offers publishing, and submits valid values', async () => {
    const onSubmit = renderForm();
    type('Title', 'RegiPay: Event Payments');
    await waitFor(() => expect(input('Slug').value).toBe('regipay-event-payments'));
    type('Short description', 'Registration and payments.');
    type('Overview', 'An overview.');
    fireEvent.click(await screen.findByLabelText('React'));
    fireEvent.click(screen.getByLabelText('Publish now (otherwise saved as a draft)'));
    fireEvent.click(screen.getByRole('button', { name: 'Create project' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({ slug: 'regipay-event-payments', published: true, technologyIds: ['tech-react'] });
  });

  it('keeps a hand-edited slug when the title changes', async () => {
    renderForm();
    type('Slug', 'custom-slug');
    type('Title', 'Another title');
    await waitFor(() => expect(input('Title').value).toBe('Another title'));
    expect(input('Slug').value).toBe('custom-slug');
  });

  it('edits: loads existing values, hides the publish toggle and keeps the slug', async () => {
    renderForm({ mode: 'edit', defaultValues: EXISTING, submitLabel: 'Save changes' });
    expect(input('Title').value).toBe('AutoDoc');
    expect(input('Slug').value).toBe('autodoc');
    expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('PROTOTYPE');
    expect((screen.getByLabelText('Feature on the homepage') as HTMLInputElement).checked).toBe(true);
    expect(screen.queryByLabelText(/Publish now/)).toBeNull();
    expect(((await screen.findByLabelText('TypeScript')) as HTMLInputElement).checked).toBe(true);
    // Categories arrive after the form mounts; the saved category must still be the one shown.
    const category = screen.getByLabelText('Category') as HTMLSelectElement;
    await waitFor(() => expect(category.selectedOptions[0]?.textContent).toBe('Software Engineering'));
    expect(category.value).toBe('cat-1');
    type('Title', 'AutoDoc 2');
    expect(input('Slug').value).toBe('autodoc');
  });

  it('shows API field errors, slug conflicts and other failures', async () => {
    const failures = [
      new ApiError({
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Invalid.',
        details: [{ field: 'overview', message: 'Overview is too vague.' }],
      }),
      new ApiError({ status: 409, code: 'CONFLICT', message: 'A project with this slug already exists.' }),
      new ApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Boom' }),
    ];
    const onSubmit = vi.fn(async () => {
      throw failures.shift();
    });
    renderForm({ mode: 'edit', defaultValues: EXISTING, submitLabel: 'Save changes', onSubmit });
    const save = () => fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    save();
    expect(await screen.findByText('Overview is too vague.')).toBeTruthy();
    save();
    expect(await screen.findByText('A project with this slug already exists.')).toBeTruthy();
    expect(input('Slug').getAttribute('aria-invalid')).toBe('true');
    save();
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('The project was not saved.');
    expect(within(alert).getByText(/server had a problem/)).toBeTruthy();
  });
});

describe('project form payloads', () => {
  it('turns blank optional fields into nulls for creation', () => {
    expect(toCreateProjectBody({ ...EXISTING, problemStatement: '  ', categoryId: '', liveUrl: '' })).toMatchObject({
      problemStatement: null,
      categoryId: null,
      liveUrl: null,
      startDate: '2024-02-01',
      endDate: null,
      published: true,
    });
  });

  it('sends only changed fields, never publication state, when updating', () => {
    expect(toUpdateProjectBody({ ...EXISTING, title: 'New', published: false, endDate: '2024-06-30' }, EXISTING)).toEqual({
      title: 'New',
      endDate: '2024-06-30',
    });
    expect(toUpdateProjectBody(EXISTING, EXISTING)).toEqual({});
  });

  it('slugifies titles to the API slug format', () => {
    expect(slugify('  Café — Señor  Systems! ')).toBe('cafe-senor-systems');
    expect(slugify('---')).toBe('');
  });
});
