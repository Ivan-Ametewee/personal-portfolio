import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const skill = (o: object) => ({
  id: 's-1',
  name: 'TypeScript',
  description: null,
  proficiencyLevel: 'HANDS_ON_EXPERIENCE',
  category: { id: 'sc-1', name: 'Programming Languages' },
  displayOrder: 0,
  published: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...o,
});
const SKILLS = [
  skill({}),
  skill({ id: 's-2', name: 'Python', displayOrder: 1, published: false, proficiencyLevel: 'LEARNING' }),
  skill({ id: 's-3', name: 'VLANs', category: { id: 'sc-2', name: 'Networking and Infrastructure' } }),
];

function stubBackend(postReply?: object) {
  let items = [...SKILLS];
  const writes: { method: string; body?: unknown }[] = [];
  stubApi({
    '/admin/skills': (_url, init) => {
      if (init?.method === 'POST') {
        const body = JSON.parse(String(init.body));
        writes.push({ method: 'POST', body });
        if (postReply) return postReply as never;
        const created = skill({ ...body, id: 's-new', category: { id: body.categoryId, name: 'Empty Category' } });
        items = [...items, created];
        return { status: 201, data: created };
      }
      return { status: 200, data: { items } };
    },
    '/admin/skills/s-2': (_url, init) => {
      const body = JSON.parse(String(init?.body));
      writes.push({ method: 'PATCH', body });
      items = items.map((item) => (item.id === 's-2' ? { ...item, ...body } : item));
      return { status: 200, data: items.find((item) => item.id === 's-2') };
    },
  });
  return writes;
}

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('admin skills management', () => {
  it('groups skills by category with proficiency, order and visibility', async () => {
    stubBackend();
    renderRoute('/admin/skills', { session: fakeSession() });
    const languages = await screen.findByRole('region', { name: 'Programming Languages' });
    expect(
      within(languages)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['TypeScript', 'Python']);
    expect(languages.textContent).toContain('Learning, order 1, hidden');
    expect(within(screen.getByRole('region', { name: 'Networking and Infrastructure' })).getByRole('heading', { name: 'VLANs' })).toBeTruthy();
  });

  it('creates a skill in any category, including an empty one, and rejects invalid entries', async () => {
    const writes = stubBackend();
    renderRoute('/admin/skills', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Add skill' }));
    const form = screen.getByRole('region', { name: 'New skill' });
    type('Display order', '-1');
    fireEvent.click(within(form).getByRole('button', { name: 'Add skill' }));
    expect(await screen.findByText('Name is required.')).toBeTruthy();
    expect(screen.getByText('Choose a category.')).toBeTruthy();
    expect(screen.getByText('Display order must be a whole number of 0 or more.')).toBeTruthy();
    expect(writes).toHaveLength(0);

    type('Name', 'Docker');
    const category = within(form).getByLabelText('Category') as HTMLSelectElement;
    await within(category).findByRole('option', { name: 'Empty Category' });
    fireEvent.change(category, { target: { value: 'sc-3' } });
    fireEvent.change(within(form).getByLabelText('Proficiency'), { target: { value: 'WORKING_KNOWLEDGE' } });
    type('Display order', '3');
    fireEvent.click(within(form).getByRole('button', { name: 'Add skill' }));
    expect((await screen.findByRole('status')).textContent).toBe('Added “Docker”.');
    expect(writes[0]!.body).toEqual({
      name: 'Docker',
      categoryId: 'sc-3',
      proficiencyLevel: 'WORKING_KNOWLEDGE',
      description: null,
      displayOrder: 3,
      published: true,
    });
  });

  it('shows a duplicate name conflict on the name field', async () => {
    stubBackend({
      status: 409,
      body: { success: false, error: { code: 'CONFLICT', message: 'A skill with this name already exists in the category.', requestId: 'r' } },
    });
    renderRoute('/admin/skills', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Add skill' }));
    const form = screen.getByRole('region', { name: 'New skill' });
    type('Name', 'TypeScript');
    const category = within(form).getByLabelText('Category') as HTMLSelectElement;
    await within(category).findByRole('option', { name: 'Programming Languages' });
    fireEvent.change(category, { target: { value: 'sc-1' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Add skill' }));
    expect(await screen.findByText('A skill with this name already exists in the category.')).toBeTruthy();
    expect(screen.getByLabelText('Name').getAttribute('aria-invalid')).toBe('true');
  });

  it('changes display order and category of an existing skill', async () => {
    const writes = stubBackend();
    renderRoute('/admin/skills', { session: fakeSession() });
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Python' }));
    const form = screen.getByRole('region', { name: 'Edit Python' });
    const category = within(form).getByLabelText('Category') as HTMLSelectElement;
    await within(category).findByRole('option', { name: 'Networking and Infrastructure' });
    expect(category.value).toBe('sc-1');
    fireEvent.change(category, { target: { value: 'sc-2' } });
    fireEvent.change(within(form).getByLabelText('Display order'), { target: { value: '0' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('status')).textContent).toBe('Saved “Python”.');
    expect(writes[0]).toMatchObject({ method: 'PATCH', body: { categoryId: 'sc-2', displayOrder: 0 } });
  });
});
