import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const media = (o: object) => ({
  id: 'md-1',
  bucket: 'portfolio-media',
  objectPath: 'images/a.png',
  url: 'https://storage.example.com/images/a.png',
  fileName: 'dashboard.png',
  mimeType: 'image/png',
  fileSize: 245_760,
  mediaType: 'IMAGE',
  visibility: 'PUBLIC',
  altText: 'Monitoring dashboard showing uptime',
  caption: 'Grafana overview',
  projectId: null,
  displayOrder: 0,
  createdAt: '2026-12-02T09:00:00.000Z',
  ...o,
});
const ITEMS = [
  media({}),
  media({
    id: 'md-2',
    fileName: 'cv.pdf',
    mimeType: 'application/pdf',
    mediaType: 'DOCUMENT',
    fileSize: 1_572_864,
    altText: null,
    caption: null,
    url: 'https://storage.example.com/docs/cv.pdf',
  }),
  media({ id: 'md-3', fileName: 'no-alt.webp', mimeType: 'image/webp', altText: null, caption: null }),
  media({ id: 'md-4', fileName: 'evil.png', url: 'javascript:alert(1)' }),
];

function stubBackend() {
  let items = [...ITEMS];
  const deletes: string[] = [];
  stubApi({
    '/admin/media': () => ({ status: 200, data: { items } }),
    '/admin/media/md-1': () => {
      deletes.push('md-1');
      items = items.filter((item) => item.id !== 'md-1');
      return { status: 204, body: null };
    },
  });
  return deletes;
}

const card = async (name: string) => within(await screen.findByRole('article', { name }));

describe('admin media library', () => {
  it('previews images with their alt text and shows file facts and captions', async () => {
    stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    const image = await card('dashboard.png');
    const img = image.getByRole('img', { name: 'Monitoring dashboard showing uptime' });
    expect(img.getAttribute('src')).toBe('https://storage.example.com/images/a.png');
    expect(image.getByText(/image\/png, 240 KB, uploaded Dec 2, 2026/)).toBeTruthy();
    expect(image.getByText('Grafana overview')).toBeTruthy();
  });

  it('shows documents with an icon and flags images missing alt text', async () => {
    stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    const doc = await card('cv.pdf');
    expect(doc.queryByRole('img')).toBeNull();
    expect(doc.getByText(/application\/pdf, 1.5 MB/)).toBeTruthy();
    expect(doc.getByRole('link', { name: /Open file/ }).getAttribute('href')).toBe('https://storage.example.com/docs/cv.pdf');
    expect((await card('no-alt.webp')).getByText('Missing')).toBeTruthy();
  });

  it('never renders an unsafe URL', async () => {
    stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    const evil = await card('evil.png');
    expect(evil.queryByRole('img')).toBeNull();
    expect(evil.queryByRole('link')).toBeNull();
  });

  it('deletes a file only after confirmation', async () => {
    const deletes = stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    const item = await card('dashboard.png');
    fireEvent.click(item.getByRole('button', { name: 'Delete dashboard.png' }));
    expect(deletes).toHaveLength(0);
    fireEvent.click(within(item.getByRole('group', { name: 'Confirm deleting dashboard.png' })).getByRole('button', { name: 'Cancel' }));
    expect(item.getByRole('button', { name: 'Delete dashboard.png' })).toBeTruthy();
    fireEvent.click(item.getByRole('button', { name: 'Delete dashboard.png' }));
    fireEvent.click(within(item.getByRole('group', { name: 'Confirm deleting dashboard.png' })).getByRole('button', { name: 'Delete' }));
    expect((await screen.findByRole('status')).textContent).toBe('Deleted “dashboard.png”.');
    expect(deletes).toEqual(['md-1']);
    await waitFor(() => expect(screen.queryByRole('article', { name: 'dashboard.png' })).toBeNull());
  });

  it('shows an empty state', async () => {
    stubApi({});
    renderRoute('/admin/media', { session: fakeSession() });
    expect(await screen.findByText('No media yet')).toBeTruthy();
  });
});
