import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const RECORD = {
  id: 'exp-1',
  organization: 'Acme',
  position: 'Engineer',
  employmentType: 'EMPLOYMENT',
  location: 'Accra',
  description: null,
  responsibilities: ['Build things', 'Fix things'],
  achievements: [],
  technologies: ['TypeScript'],
  startDate: '2025-01-01',
  endDate: null,
  current: true,
  displayOrder: 0,
  published: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

/** In-memory /admin/experience backend recording each write. */
function stubBackend(initial = [RECORD]) {
  let items = [...initial];
  const writes: { method: string; path: string; body?: unknown }[] = [];
  stubApi({
    '/admin/experience': (_url, init) => {
      if (init?.method === 'POST') {
        const body = JSON.parse(String(init.body));
        writes.push({ method: 'POST', path: '/admin/experience', body });
        const created = { ...RECORD, ...body, id: 'exp-new' };
        items = [...items, created];
        return { status: 201, data: created };
      }
      return { status: 200, data: { items } };
    },
    '/admin/experience/exp-1': (_url, init) => {
      if (init?.method === 'DELETE') {
        writes.push({ method: 'DELETE', path: '/admin/experience/exp-1' });
        items = items.filter((item) => item.id !== 'exp-1');
        return { status: 204, body: null };
      }
      const body = JSON.parse(String(init?.body));
      writes.push({ method: 'PATCH', path: '/admin/experience/exp-1', body });
      items = items.map((item) => (item.id === 'exp-1' ? { ...item, ...body } : item));
      return { status: 200, data: items.find((item) => item.id === 'exp-1') };
    },
  });
  return writes;
}

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('admin experience management', () => {
  it('lists records with dates and visibility', async () => {
    stubBackend();
    renderRoute('/admin/experience', { session: fakeSession() });
    const item = (await screen.findByRole('heading', { level: 2, name: 'Engineer' })).closest('li')!;
    expect(item.textContent).toContain('Acme');
    expect(item.textContent).toContain('Jan 2025 – Present');
    expect(item.textContent).toContain('Shown publicly');
  });

  it('creates a record, validating date rules first', async () => {
    const writes = stubBackend();
    renderRoute('/admin/experience', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Add experience' }));
    const form = screen.getByRole('region', { name: 'New experience' });
    type('Position', 'Intern');
    type('Organization', 'Netco');
    fireEvent.change(within(form).getByLabelText('Employment type'), { target: { value: 'INTERNSHIP' } });
    type('Start date', '2024-09-01');
    fireEvent.click(within(form).getByRole('button', { name: 'Add experience' }));
    expect(await screen.findByText('An end date is required unless the position is current.')).toBeTruthy();
    expect(writes).toHaveLength(0);

    type('End date', '2024-11-30');
    type('Responsibilities', 'Configure VLANs\n\n  Monitor alerts  ');
    fireEvent.click(within(form).getByRole('button', { name: 'Add experience' }));
    expect((await screen.findByRole('status')).textContent).toBe('Added “Intern”.');
    expect(writes[0]!.body).toMatchObject({
      position: 'Intern',
      organization: 'Netco',
      employmentType: 'INTERNSHIP',
      startDate: '2024-09-01',
      endDate: '2024-11-30',
      current: false,
      responsibilities: ['Configure VLANs', 'Monitor alerts'],
      location: null,
      displayOrder: 0,
      published: true,
    });
    expect(await screen.findByRole('heading', { level: 2, name: 'Intern' })).toBeTruthy();
  });

  it('edits a record with its values preloaded', async () => {
    const writes = stubBackend();
    renderRoute('/admin/experience', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Engineer' }));
    const form = screen.getByRole('region', { name: 'Edit Engineer' });
    expect((within(form).getByLabelText('Responsibilities') as HTMLTextAreaElement).value).toBe('Build things\nFix things');
    expect((within(form).getByLabelText('I currently work here') as HTMLInputElement).checked).toBe(true);
    fireEvent.click(within(form).getByLabelText('I currently work here'));
    type('End date', '2025-12-31');
    type('Position', 'Senior Engineer');
    fireEvent.click(within(form).getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toBe('Saved “Senior Engineer”.');
    expect(writes[0]).toMatchObject({ method: 'PATCH', body: { position: 'Senior Engineer', current: false, endDate: '2025-12-31' } });
    expect(await screen.findByRole('heading', { level: 2, name: 'Senior Engineer' })).toBeTruthy();
  });

  it('deletes a record only after confirmation', async () => {
    const writes = stubBackend();
    renderRoute('/admin/experience', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Engineer' }));
    expect(writes).toHaveLength(0);
    const confirm = screen.getByRole('group', { name: 'Confirm deleting Engineer' });
    fireEvent.click(within(confirm).getByRole('button', { name: 'Delete' }));
    expect((await screen.findByRole('status')).textContent).toBe('Deleted “Engineer”.');
    expect(writes).toEqual([{ method: 'DELETE', path: '/admin/experience/exp-1' }]);
    await waitFor(() => expect(screen.queryByRole('heading', { level: 2, name: 'Engineer' })).toBeNull());
  });

  it('shows API validation errors on the form', async () => {
    stubApi({
      '/admin/experience': (_url, init) =>
        init?.method === 'POST'
          ? {
              status: 400,
              body: {
                success: false,
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'Invalid',
                  details: [{ field: 'organization', message: 'Organization is not allowed.' }],
                  requestId: 'r',
                },
              },
            }
          : { status: 200, data: { items: [] } },
    });
    renderRoute('/admin/experience', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Add experience' }));
    type('Position', 'X');
    type('Organization', 'Y');
    type('Start date', '2024-01-01');
    fireEvent.click(screen.getByLabelText('I currently work here'));
    fireEvent.click(within(screen.getByRole('region', { name: 'New experience' })).getByRole('button', { name: 'Add experience' }));
    expect(await screen.findByText('Organization is not allowed.')).toBeTruthy();
  });
});
