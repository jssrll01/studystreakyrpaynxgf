import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const need = ['index.html', 'sw.js', 'manifest.webmanifest', 'offline.html', '_headers', 'favicon.svg', 'favicon.ico', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
const missing = need.filter((f) => !existsSync(`dist/${f}`));
if (missing.length) {
  console.log('BUILD CHECK FAILED. Missing in dist:', missing.join(', '));
  process.exitCode = 1;
} else {
  const assets = existsSync('dist/assets') ? readdirSync('dist/assets').map((f) => `/assets/${f}`) : [];
  let sw = readFileSync('dist/sw.js', 'utf8');
  sw = sw.replace('__BUILD__', Date.now().toString(36)).replace('/*__PRECACHE__*/[]', JSON.stringify(assets));
  writeFileSync('dist/sw.js', sw);
  console.log(`Service worker stamped. Precached ${assets.length} assets. All required files present.`);
}
