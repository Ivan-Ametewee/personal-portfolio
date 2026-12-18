import { describe, expect, it } from 'vitest';
import { detectFileType, validateMediaFile } from '../../src/modules/admin-media/file-validation.js';

const hex = (h: string) => Buffer.from(h.replace(/\s/g, ''), 'hex');
export const samples = {
  jpeg: hex('ffd8ffe000104a46494600'),
  png: hex('89504e470d0a1a0a0000000d49484452'),
  webp: Buffer.concat([Buffer.from('RIFF'), hex('24000000'), Buffer.from('WEBPVP8 ')]),
  pdf: Buffer.from('%PDF-1.7\n%âãÏÓ\n'),
  gif: Buffer.from('GIF89a'),
  svg: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
  html: Buffer.from('<!doctype html><script>alert(1)</script>'),
};

describe('detectFileType', () => {
  it.each([
    ['jpeg', 'image/jpeg', 'jpg', 'IMAGE'],
    ['png', 'image/png', 'png', 'IMAGE'],
    ['webp', 'image/webp', 'webp', 'IMAGE'],
    ['pdf', 'application/pdf', 'pdf', 'DOCUMENT'],
  ] as const)('detects %s from content', (name, mimeType, extension, mediaType) => {
    expect(detectFileType(samples[name])).toEqual({ mimeType, extension, mediaType });
  });

  it.each(['gif', 'svg', 'html'] as const)('rejects unsupported %s content', (name) => {
    expect(detectFileType(samples[name])).toBeNull();
  });

  it('does not treat a RIFF file without the WEBP marker as WebP', () => {
    expect(detectFileType(Buffer.concat([Buffer.from('RIFF'), hex('24000000'), Buffer.from('WAVEfmt ')]))).toBeNull();
  });
});

describe('validateMediaFile', () => {
  const MAX = 1024;

  it('accepts supported files and returns the detected type', () => {
    expect(validateMediaFile({ buffer: samples.png, declaredMimeType: 'image/png' }, MAX).mimeType).toBe('image/png');
    expect(validateMediaFile({ buffer: samples.jpeg, declaredMimeType: 'image/jpg' }, MAX).mimeType).toBe('image/jpeg');
  });

  it('enforces the maximum size with FILE_TOO_LARGE (413)', () => {
    expect(() => validateMediaFile({ buffer: Buffer.alloc(MAX + 1, 0xff) }, MAX)).toThrow(
      expect.objectContaining({ statusCode: 413, code: 'FILE_TOO_LARGE' }),
    );
  });

  it.each([
    ['unsupported content', { buffer: samples.svg, declaredMimeType: 'image/svg+xml' }],
    ['HTML disguised as PNG', { buffer: samples.html, declaredMimeType: 'image/png' }],
    ['a mismatched declared type', { buffer: samples.pdf, declaredMimeType: 'image/png' }],
    ['an empty file', { buffer: Buffer.alloc(0) }],
  ])('rejects %s with INVALID_FILE_TYPE (415)', (_label, file) => {
    expect(() => validateMediaFile(file, MAX)).toThrow(expect.objectContaining({ statusCode: 415, code: 'INVALID_FILE_TYPE' }));
  });
});
