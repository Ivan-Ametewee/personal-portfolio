import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { manifest } from '../pwa.manifest';

const root = resolve(__dirname, '..');
const pngSize = (file: string) => {
  const bytes = readFileSync(resolve(root, 'public', file.replace(/^\//, '')));
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
};

describe('web app manifest', () => {
  it('has the fields browsers need to offer installation', () => {
    expect(manifest).toMatchObject({ name: expect.any(String), short_name: expect.any(String), start_url: '/', scope: '/', display: 'standalone' });
    expect(manifest.short_name!.length).toBeLessThanOrEqual(12);
    expect(manifest.description).toBeTruthy();
    expect(manifest.theme_color).toMatch(/^#[0-9a-f]{6}$/);
    expect(manifest.background_color).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('lists 192px, 512px and maskable PNG icons that exist at their stated sizes', () => {
    const icons = manifest.icons!;
    expect(icons.map((i) => `${i.sizes} ${i.purpose}`)).toEqual(expect.arrayContaining(['192x192 any', '512x512 any', '512x512 maskable']));
    for (const icon of icons) {
      expect(existsSync(resolve(root, 'public', icon.src.replace(/^\//, '')))).toBe(true);
      expect(pngSize(icon.src)).toBe(icon.sizes);
    }
  });

  it('declares the theme colour and icons in the page head', () => {
    const html = readFileSync(resolve(root, 'index.html'), 'utf8');
    expect(html).toContain(`<meta name="theme-color" content="${manifest.theme_color}" />`);
    for (const href of ['/favicon-48x48.png', '/apple-touch-icon-180x180.png']) {
      expect(html).toContain(`href="${href}"`);
      expect(existsSync(resolve(root, 'public', href.slice(1)))).toBe(true);
    }
  });
});
