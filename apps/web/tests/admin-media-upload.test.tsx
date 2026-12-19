import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MAX_UPLOAD_BYTES } from '@/features/admin-media/media-upload';
import { fakeSession } from './helpers/fake-auth';
import { stubApi } from './helpers/fetch-stub';
import { renderRoute } from './helpers/render-route';

const PROJECT = {
  id: 'p-1',
  title: 'Network monitor',
  slug: 'network-monitor',
  status: 'COMPLETED',
  published: true,
  featured: false,
  category: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
};
const uploaded = (o: object) => ({
  id: 'md-new',
  bucket: 'b',
  objectPath: 'images/x.png',
  url: 'https://storage.example.com/images/x.png',
  fileName: 'diagram.png',
  mimeType: 'image/png',
  fileSize: 4,
  mediaType: 'IMAGE',
  visibility: 'PUBLIC',
  altText: null,
  caption: null,
  projectId: null,
  displayOrder: 0,
  createdAt: '2026-12-03T09:00:00.000Z',
  ...o,
});

/** In-memory media backend recording each upload's form fields. */
function stubBackend(uploadReply?: object) {
  let items: object[] = [];
  const uploads: Record<string, FormDataEntryValue>[] = [];
  const spy = stubApi({
    '/admin/projects': { status: 200, data: { items: [PROJECT] } },
    '/admin/media': (_url, init) => {
      if (init?.method !== 'POST') return { status: 200, data: { items } };
      const form = init.body as FormData;
      uploads.push(Object.fromEntries(form.entries()));
      if (uploadReply) return uploadReply as never;
      const file = form.get('file') as File;
      const created = uploaded({ fileName: file.name, altText: form.get('altText') ?? null, caption: form.get('caption') ?? null });
      items = [created, ...items];
      return { status: 201, data: created };
    },
  });
  return { uploads, spy };
}

const png = (name = 'diagram.png', size = 4) => new File([new Uint8Array(size)], name, { type: 'image/png' });
const fileInput = () => screen.getByLabelText('File') as HTMLInputElement;
const choose = (file: File) => {
  Object.defineProperty(fileInput(), 'files', { value: [file], configurable: true });
  fireEvent.change(fileInput());
};
const describe_ = (text: string) => fireEvent.change(screen.getByLabelText('Alt text'), { target: { value: text } });
const uploadButton = () => screen.getByRole('button', { name: /^(Upload|Uploading…)$/ }) as HTMLButtonElement;

describe('media upload', () => {
  it('uploads a file with its details and shows it in the library', async () => {
    const { uploads } = stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    choose(png());
    fireEvent.change(screen.getByLabelText('Alt text'), { target: { value: '  Network diagram  ' } });
    fireEvent.change(screen.getByLabelText('Caption (optional)'), { target: { value: 'Topology' } });
    const project = screen.getByLabelText('Project (optional)') as HTMLSelectElement;
    await within(project).findByRole('option', { name: 'Network monitor' });
    fireEvent.change(project, { target: { value: 'p-1' } });
    fireEvent.click(uploadButton());

    expect((await screen.findByRole('status')).textContent).toBe('Uploaded “diagram.png”.');
    expect(uploads).toHaveLength(1);
    expect(uploads[0]!.altText).toBe('Network diagram');
    expect(uploads[0]!.caption).toBe('Topology');
    expect(uploads[0]!.projectId).toBe('p-1');
    expect((uploads[0]!.file as File).name).toBe('diagram.png');
    const card = await screen.findByRole('article', { name: 'diagram.png' });
    expect(within(card).getByRole('img', { name: 'Network diagram' })).toBeTruthy();
    expect((screen.getByLabelText('Alt text') as HTMLInputElement).value).toBe('');
  });

  it.each([
    ['an unsupported type', new File(['hello'], 'notes.txt', { type: 'text/plain' }), 'Choose a JPEG, PNG, WebP or PDF file.'],
    ['a renamed file', new File(['x'], 'photo.png', { type: 'application/zip' }), 'Choose a JPEG, PNG, WebP or PDF file.'],
    ['an empty file', png('empty.png', 0), 'The file is empty.'],
    ['an oversized file', png('huge.png', MAX_UPLOAD_BYTES + 1), 'The file is 5 MB; the limit is 5 MB.'],
  ])('rejects %s before uploading', async (_label, file, message) => {
    const { uploads } = stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    choose(file);
    expect(screen.getByText(message)).toBeTruthy();
    expect(fileInput().getAttribute('aria-invalid')).toBe('true');
    fireEvent.click(uploadButton());
    expect(uploads).toHaveLength(0);
  });

  it('asks for a file when none is chosen', async () => {
    const { uploads } = stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    fireEvent.click(uploadButton());
    expect(screen.getByText('Choose a file to upload.')).toBeTruthy();
    expect(document.activeElement).toBe(fileInput());
    expect(uploads).toHaveLength(0);
  });

  it('shows a loading state while uploading and prevents a second upload', async () => {
    const { spy } = stubBackend();
    const stubbed = spy.getMockImplementation()!;
    let resolve!: (response: Response) => void;
    let posts = 0;
    spy.mockImplementation((input, init) => {
      if (init?.method === 'POST') {
        posts += 1;
        return new Promise<Response>((r) => (resolve = r));
      }
      return stubbed(input, init);
    });
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    choose(png());
    describe_('Diagram');
    fireEvent.click(uploadButton());
    await waitFor(() => expect(uploadButton().disabled).toBe(true));
    expect(uploadButton().textContent).toBe('Uploading…');
    expect(screen.getByRole('status').textContent).toBe('Uploading diagram.png (4 B)…');
    expect(fileInput().disabled).toBe(true);
    fireEvent.submit(uploadButton().form!);
    await new Promise((r) => setTimeout(r, 20));
    expect(posts).toBe(1);
    await act(async () => resolve(new Response(JSON.stringify({ success: true, data: uploaded({}) }), { status: 201 })));
    expect(await screen.findByText('Uploaded “diagram.png”.')).toBeTruthy();
  });

  it('requires alt text for images before uploading', async () => {
    const { uploads } = stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    choose(png());
    describe_('   ');
    fireEvent.click(uploadButton());
    expect(screen.getByText('Alternative text is required for images.')).toBeTruthy();
    const alt = screen.getByLabelText('Alt text');
    expect(alt.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(alt);
    expect(uploads).toHaveLength(0);
    describe_('Diagram');
    expect(screen.queryByText('Alternative text is required for images.')).toBeNull();
  });

  it('uploads a PDF without alt text', async () => {
    const { uploads } = stubBackend();
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    choose(new File(['%PDF-1.7'], 'cv.pdf', { type: 'application/pdf' }));
    fireEvent.click(uploadButton());
    expect(await screen.findByText('Uploaded “cv.pdf”.')).toBeTruthy();
    expect(uploads[0]!.altText).toBeUndefined();
  });

  it('shows the API alt text error on the field', async () => {
    stubBackend({
      status: 400,
      body: {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid',
          details: [{ field: 'altText', message: 'Must be at most 300 characters.' }],
          requestId: 'r',
        },
      },
    });
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    choose(png());
    describe_('Diagram');
    fireEvent.click(uploadButton());
    expect(await screen.findByText('Must be at most 300 characters.')).toBeTruthy();
    expect(screen.getByLabelText('Alt text').getAttribute('aria-invalid')).toBe('true');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('explains a server rejection', async () => {
    stubBackend({
      status: 415,
      body: {
        success: false,
        error: { code: 'INVALID_FILE_TYPE', message: 'Unsupported file type. Upload a JPEG, PNG, WebP or PDF file.', requestId: 'r' },
      },
    });
    renderRoute('/admin/media', { session: fakeSession() });
    await screen.findByText('No media yet');
    choose(png());
    describe_('Diagram');
    fireEvent.click(uploadButton());
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('The file was not uploaded.');
    expect(alert.textContent).toContain('Unsupported file type.');
  });
});
