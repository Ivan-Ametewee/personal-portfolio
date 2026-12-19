import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const ADMIN_PROFILE = {
  id: 'profile-1',
  fullName: 'Ada Example',
  headline: 'Software Developer',
  biography: 'I build practical software.',
  email: 'ada@example.com',
  location: 'Accra, Ghana',
  githubUrl: 'https://github.com/ada',
  linkedinUrl: null,
  websiteUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

/** One stored profile behind both the admin and public endpoints, so saves show up publicly. */
function stubBackend() {
  let stored = { ...ADMIN_PROFILE };
  const patches: unknown[] = [];
  stubApi({
    '/admin/profile': (_url, init) => {
      if (init?.method === 'PATCH') {
        const body = JSON.parse(String(init.body));
        patches.push(body);
        stored = { ...stored, ...body };
      }
      return { status: 200, data: stored };
    },
    '/profile': () => ({
      status: 200,
      data: {
        id: stored.id,
        fullName: stored.fullName,
        headline: stored.headline,
        biography: stored.biography,
        location: stored.location,
        email: stored.email,
        profileImage: null,
        socialLinks: { github: stored.githubUrl, linkedin: stored.linkedinUrl, website: stored.websiteUrl },
      },
    }),
  });
  return patches;
}

const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement;
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));

describe('admin profile editor', () => {
  it('loads the current profile into the form', async () => {
    stubBackend();
    renderRoute('/admin/profile', { session: fakeSession() });
    expect(((await screen.findByLabelText('Full name')) as HTMLInputElement).value).toBe('Ada Example');
    expect(field('Headline').value).toBe('Software Developer');
    expect(field('Public email (optional)').value).toBe('ada@example.com');
    expect(field('GitHub URL (optional)').value).toBe('https://github.com/ada');
    expect(field('LinkedIn URL (optional)').value).toBe('');
  });

  it('validates fields before saving', async () => {
    const patches = stubBackend();
    renderRoute('/admin/profile', { session: fakeSession() });
    await screen.findByLabelText('Full name');
    type('Full name', '  ');
    type('Public email (optional)', 'not-an-email');
    type('Website URL (optional)', 'javascript:alert(1)');
    save();
    expect(await screen.findByText('Name is required.')).toBeTruthy();
    expect(screen.getByText('A valid email address is required.')).toBeTruthy();
    expect(screen.getByText('A valid http(s) URL is required.')).toBeTruthy();
    expect(patches).toHaveLength(0);
  });

  it('saves the profile, clearing blank fields, and the public page shows the change', async () => {
    const patches = stubBackend();
    renderRoute('/admin/profile', { session: fakeSession() });
    await screen.findByLabelText('Full name');
    type('Headline', 'Network Engineer | Software Developer');
    type('GitHub URL (optional)', '');
    type('LinkedIn URL (optional)', 'https://linkedin.com/in/ada');
    save();
    const status = await screen.findByRole('status');
    expect(status.textContent).toContain('Saved the profile.');
    expect(patches).toEqual([
      {
        fullName: 'Ada Example',
        headline: 'Network Engineer | Software Developer',
        biography: 'I build practical software.',
        email: 'ada@example.com',
        location: 'Accra, Ghana',
        githubUrl: null,
        linkedinUrl: 'https://linkedin.com/in/ada',
        websiteUrl: null,
      },
    ]);

    fireEvent.click(screen.getByRole('link', { name: 'View the About page' }));
    await waitFor(() => expect(screen.getByText('Network Engineer | Software Developer')).toBeTruthy());
  });

  it('shows API field errors on the form', async () => {
    stubApi({
      '/admin/profile': (_url, init) =>
        init?.method === 'PATCH'
          ? {
              status: 400,
              body: {
                success: false,
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'Invalid',
                  details: [{ field: 'headline', message: 'Must be at most 240 characters.' }],
                  requestId: 'r',
                },
              },
            }
          : { status: 200, data: ADMIN_PROFILE },
    });
    renderRoute('/admin/profile', { session: fakeSession() });
    await screen.findByLabelText('Full name');
    save();
    expect(await screen.findByText('Must be at most 240 characters.')).toBeTruthy();
    expect(field('Headline').getAttribute('aria-invalid')).toBe('true');
  });

  it('explains when no profile exists yet', async () => {
    stubApi({
      '/admin/profile': {
        status: 404,
        body: { success: false, error: { code: 'NOT_FOUND', message: 'No profile has been configured.', requestId: 'r' } },
      },
    });
    renderRoute('/admin/profile', { session: fakeSession() });
    expect(await screen.findByText('No profile has been set up yet')).toBeTruthy();
  });
});
