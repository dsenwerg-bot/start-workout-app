import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'icons');
mkdirSync(outDir, { recursive: true });

const CRC_TABLE = new Uint32Array(256).map((_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(size, pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;

  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function mix(from, to, t) {
  return Math.round(from + (to - from) * t);
}

function gradient(t) {
  if (t <= 0.52) {
    const local = t / 0.52;
    return [
      mix(0x7c, 0x4e, local),
      mix(0x5c, 0x8c, local),
      mix(0xff, 0xff, local),
    ];
  }
  const local = (t - 0.52) / 0.48;
  return [mix(0x4e, 0x35, local), mix(0x8c, 0xe0, local), mix(0xff, 0xd0, local)];
}

function render(size, { rounded }) {
  const pixels = Buffer.alloc(size * size * 4);
  const center = (size - 1) / 2;
  const half = size / 2;
  const corner = size * 0.22;
  const ringRadius = size * 0.225;
  const ringWidth = size * 0.095;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let alpha = 1;
      if (rounded) {
        const qx = Math.abs(x - center) - (half - corner);
        const qy = Math.abs(y - center) - (half - corner);
        const outside =
          Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
          Math.min(Math.max(qx, qy), 0) -
          corner;
        alpha = clamp(0.5 - outside, 0, 1);
      }

      const diagonal = (x + y) / (2 * (size - 1));
      const [r, g, b] = gradient(diagonal);

      const dx = x - center;
      const dy = y - center;
      const distance = Math.hypot(dx, dy);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const inGap = Math.abs(angle) < 34;
      const ring = inGap
        ? 0
        : clamp(ringWidth / 2 + 0.75 - Math.abs(distance - ringRadius), 0, 1);

      const offset = (y * size + x) * 4;
      pixels[offset] = mix(r, 255, ring);
      pixels[offset + 1] = mix(g, 255, ring);
      pixels[offset + 2] = mix(b, 255, ring);
      pixels[offset + 3] = Math.round(alpha * 255);
    }
  }

  return encodePng(size, pixels);
}

const fixtures = [
  { name: 'icon-192.png', size: 192, rounded: true },
  { name: 'icon-512.png', size: 512, rounded: true },
  { name: 'maskable-512.png', size: 512, rounded: false },
  { name: 'apple-touch-icon.png', size: 180, rounded: false },
];

for (const fixture of fixtures) {
  writeFileSync(join(outDir, fixture.name), render(fixture.size, { rounded: fixture.rounded }));
  console.log(`icons/${fixture.name}`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="СТАРТ">
  <defs>
    <linearGradient id="pulse" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7C5CFF"/>
      <stop offset="52%" stop-color="#4E8CFF"/>
      <stop offset="100%" stop-color="#35E0D0"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#pulse)"/>
  <path d="M320 160A120 120 0 1 0 320 352" fill="none" stroke="#FFFFFF" stroke-width="48" stroke-linecap="round"/>
</svg>
`;

writeFileSync(join(outDir, 'icon.svg'), svg);
console.log('icons/icon.svg');
