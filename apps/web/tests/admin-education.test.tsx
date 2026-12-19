import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const RECORD = {
  id: 'edu-1',
  institution: 'University of Ghana',
  qualification: 'BSc Computer Engineering',
  specialization: null,
  grade: 'First Class',
  startDate: '2021-09-01',
  endDate: '2025-07-31',
  description: null,
  displayOrder: 0,
  published: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function stubBackend() {
  let items = [RECORD];
  const writes: { method: string; body?: unknown }[] = [];
  stubApi({
    '/admin/education': (_url, init) => {
      if (init?.method === 'POST') {
        const body = JSON.parse(String(init.body));
        writes.push({ method: 'POST', body });
        const created = { ...RECORD, ...body, id: 'edu-new' };
        items = [...items, created];
        return { status: 201, data: created };
      }
      return { status: 200, data: { items } };
    },
    '/admin/education/edu-1': (_url, init) => {
      if (init?.method === 'DELETE') {
        writes.push({ method: 'DELETE' });
        items = items.filter((item) => item.id !== 'edu-1');
        return { status: 204, body: null };
      }
      const body = JSON.parse(String(init?.body));
      writes.push({ method: 'PATCH', body });
      items = items.map((item) => (item.id === 'edu-1' ? { ...item, ...body } : item));
      return { status: 200, data: items[0] };
    },
  });
  return writes;
}

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('admin education management', () => {
  it('lists records', async () => {
    stubBackend();
    renderRoute('/admin/education', { session: fakeSession() });
    const item = (await screen.findByRole('heading', { level: 2, name: 'BSc Computer Engineering' })).closest('li')!;
    expect(item.textContent).toContain('University of Ghana');
    expect(item.textContent).toContain('Sep 2021 – Jul 2025');
    expect(item.textContent).toContain('Shown publicly');
  });

  it('creates a record after validating it', async () => {
    const writes = stubBackend();
    renderRoute('/admin/education', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Add education' }));
    const form = screen.getByRole('region', { name: 'New education' });
    fireEvent.click(within(form).getByRole('button', { name: 'Add education' }));
    expect(await screen.findByText('Qualification is required.')).toBeTruthy();
    expect(screen.getByText('Institution is required.')).toBeTruthy();
    type('Qualification', 'WASSCE');
    type('Institution', 'Accra Academy');
    type('Start date (optional)', '2020-01-01');
    type('End date (optional)', '2019-01-01');
    fireEvent.click(within(form).getByRole('button', { name: 'Add education' }));
    expect(await screen.findByText('End date cannot be before the start date.')).toBeTruthy();
    expect(writes).toHaveLength(0);
    type('End date (optional)', '2020-06-30');
    fireEvent.click(within(form).getByRole('button', { name: 'Add education' }));
    expect((await screen.findByRole('status')).textContent).toBe('Added “WASSCE”.');
    expect(writes[0]!.body).toEqual({
      institution: 'Accra Academy',
      qualification: 'WASSCE',
      specialization: null,
      grade: null,
      description: null,
      startDate: '2020-01-01',
      endDate: '2020-06-30',
      published: true,
      displayOrder: 0,
    });
  });

  it('edits a record with its values preloaded', async () => {
    const writes = stubBackend();
    renderRoute('/admin/education', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Edit BSc Computer Engineering' }));
    expect((screen.getByLabelText('Grade (optional)') as HTMLInputElement).value).toBe('First Class');
    type('Grade (optional)', '');
    fireEvent.click(screen.getByLabelText('Show on the public site'));
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toBe('Saved “BSc Computer Engineering”.');
    expect(writes[0]).toMatchObject({ method: 'PATCH', body: { grade: null, published: false } });
    expect(await screen.findByText('Hidden')).toBeTruthy();
  });

  it('deletes a record only after confirmation', async () => {
    const writes = stubBackend();
    renderRoute('/admin/education', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Delete BSc Computer Engineering' }));
    expect(writes).toHaveLength(0);
    fireEvent.click(within(screen.getByRole('group', { name: 'Confirm deleting BSc Computer Engineering' })).getByRole('button', { name: 'Delete' }));
    expect((await screen.findByRole('status')).textContent).toBe('Deleted “BSc Computer Engineering”.');
    expect(writes).toEqual([{ method: 'DELETE' }]);
    await waitFor(() => expect(screen.getByText('No education records yet')).toBeTruthy());
  });
});
