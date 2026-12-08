import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const dist = resolve(process.cwd(), 'dist');
const manifestPath = resolve(dist, 'manifest.webmanifest');
const serviceWorkerPath = resolve(dist, 'sw.js');
const built = existsSync(manifestPath) && existsSync(serviceWorkerPath);

describe.skipIf(!built)('PWA build', () => {
  test('emits a valid manifest with icons and ru settings', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      name: string;
      short_name: string;
      lang: string;
      display: string;
      theme_color: string;
      background_color: string;
      start_url: string;
      icons: Array<{ src: string; sizes: string; purpose?: string }>;
    };

    expect(manifest.name).toContain('СТАРТ');
    expect(manifest.short_name).toBe('СТАРТ');
    expect(manifest.lang).toBe('ru');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#07080F');
    expect(manifest.background_color).toBe('#07080F');
    expect(manifest.start_url).toBe('/');

    const sizes = manifest.icons.map((icon) => icon.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });

  test('emits the service worker, icons and links them from the page', () => {
    expect(existsSync(serviceWorkerPath)).toBe(true);
    expect(existsSync(resolve(dist, 'icons/icon-192.png'))).toBe(true);
    expect(existsSync(resolve(dist, 'icons/icon-512.png'))).toBe(true);
    expect(existsSync(resolve(dist, 'icons/maskable-512.png'))).toBe(true);

    const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
    expect(html).toContain('manifest.webmanifest');
    expect(html).toContain('apple-touch-icon');
  });
});
