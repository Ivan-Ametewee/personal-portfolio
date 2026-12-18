import { describe, expect, it, vi } from 'vitest';
import { createMediaStorage } from '../../src/integrations/supabase/media-storage.js';

function setup(result: { error: unknown } | Error = { error: null }) {
  const op = vi.fn(async () => {
    if (result instanceof Error) throw result;
    return result;
  });
  const from = vi.fn(() => ({ upload: op, remove: op }));
  const storage = createMediaStorage(() => ({ storage: { from } }) as never, {
    bucket: 'portfolio-media',
    supabaseUrl: 'https://ref.supabase.co/',
  });
  return { storage, from, op };
}

describe('media storage', () => {
  it('uploads without overwriting existing objects', async () => {
    const { storage, from, op } = setup();
    await storage.upload('projects/a/cover.webp', Buffer.from('x'), 'image/webp');
    expect(from).toHaveBeenCalledWith('portfolio-media');
    expect(op).toHaveBeenCalledWith('projects/a/cover.webp', Buffer.from('x'), { contentType: 'image/webp', upsert: false });
  });

  it('removes objects by path', async () => {
    const { storage, op } = setup();
    await storage.remove('projects/a/cover.webp');
    expect(op).toHaveBeenCalledWith(['projects/a/cover.webp']);
  });

  it('resolves encoded public URLs', () => {
    expect(setup().storage.publicUrl('projects/my app/cover.webp')).toBe(
      'https://ref.supabase.co/storage/v1/object/public/portfolio-media/projects/my%20app/cover.webp',
    );
  });

  it.each([
    ['returned errors', { error: { message: 'Bucket not found', statusCode: '404' } }],
    ['thrown errors', new Error('fetch failed')],
  ])('translates %s into a generic STORAGE_ERROR', async (_label, result) => {
    const { storage } = setup(result);
    await expect(storage.upload('p', Buffer.from('x'), 'image/png')).rejects.toMatchObject({
      statusCode: 500,
      code: 'STORAGE_ERROR',
      message: 'A storage error occurred.',
    });
  });
});
