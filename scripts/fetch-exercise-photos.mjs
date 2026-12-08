// Скачивает открытые фото упражнений из базы wger (CC-BY-SA / CC0) и пишет данные о лицензии.
// Запуск: npm.cmd run photos
import { createWriteStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sources = JSON.parse(readFileSync(join(root, 'scripts', 'exercise-photo-sources.json'), 'utf8'));
const outDir = join(root, 'public', 'exercises');
mkdirSync(outDir, { recursive: true });

const credits = {};
for (const [exerciseId, wgerId] of Object.entries(sources)) {
  const response = await fetch(`https://wger.de/api/v2/exerciseinfo/${wgerId}/?format=json`);
  if (!response.ok) {
    console.warn(`skip ${exerciseId}: wger ${wgerId} -> ${response.status}`);
    continue;
  }
  const info = await response.json();
  const image = info.images.find((item) => item.is_main) ?? info.images[0];
  if (!image) {
    console.warn(`skip ${exerciseId}: no images for wger ${wgerId}`);
    continue;
  }

  const url = image.thumbnails?.medium ?? image.image;
  const ext = extname(new URL(url).pathname).toLowerCase() || '.png';
  const file = `${exerciseId}${ext}`;
  const download = await fetch(url);
  if (!download.ok) {
    console.warn(`skip ${exerciseId}: image ${download.status}`);
    continue;
  }
  await pipeline(Readable.fromWeb(download.body), createWriteStream(join(outDir, file)));

  const translation = info.translations.find((item) => item.language === 2) ?? info.translations[0];
  credits[exerciseId] = {
    file: `exercises/${file}`,
    wgerId,
    title: translation?.name ?? '',
    author: image.license_author || info.license_author || 'участники wger.de',
    license: info.license.short_name,
    licenseUrl: info.license.url,
    source: `https://wger.de/en/exercise/${wgerId}`,
  };
  console.log(`ok ${exerciseId} <- wger ${wgerId} (${info.license.short_name})`);
}

writeFileSync(
  join(root, 'src', 'data', 'exercisePhotos.json'),
  `${JSON.stringify(credits, null, 2)}\n`,
  'utf8',
);
console.log(`saved ${Object.keys(credits).length} photos`);
