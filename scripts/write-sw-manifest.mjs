import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const dist = new URL('../dist/', import.meta.url);
const files = [];
async function walk(folder = '') {
  for (const entry of await readdir(new URL(folder, dist), { withFileTypes: true })) {
    const name = folder + entry.name;
    if (entry.isDirectory()) await walk(name + '/');
    else if (name !== 'sw.js' && !name.endsWith('.zip')) files.push(name);
  }
}
await walk();
const digest = createHash('sha256');
const source = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
digest.update(source);
for (const name of files.sort()) { digest.update(name); digest.update(await readFile(new URL(name, dist))); }
const version = digest.digest('hex').slice(0, 16);
const precache = [
  'index.html', 'favicon.svg',
  ...files.filter(name => /^assets\/.*\.(js|css)$/.test(name)),
  ...['story-serif-ui', 'story-serif-ui-semibold', 'story-serif-metadata', 'story-serif-regular', 'story-serif-semibold', 'story-latin', 'story-japanese'].map(name => `fonts/${name}.woff2`),
];
for (const name of precache) if (!files.includes(name)) throw new Error(`Precache asset missing: ${name}`);
// Art and audio live in a cache keyed only by their own content, so a release
// that changes code but not media keeps the gallery on the reader's disk.
const media = [];
async function walkMedia(root, folder = '') {
  const base = new URL(`${root}/`, dist);
  for (const entry of await readdir(new URL(folder, base), { withFileTypes: true })) {
    if (entry.isDirectory()) await walkMedia(root, `${folder}${entry.name}/`);
    else if (/\.(?:webp|avif|png|jpe?g|mp3|m4a|ogg)$/.test(entry.name)) {
      const file = new URL(`${folder}${entry.name}`, base);
      media.push(`${root}/${folder}${entry.name}:${(await stat(file)).size}`);
    }
  }
}
for (const root of ['art', 'art-original', 'audio']) {
  try { await walkMedia(root); } catch { /* a build without this folder */ }
}
const mediaVersion = createHash('sha256').update(media.sort().join('\n')).digest('hex').slice(0, 12);
const manifest = `const BUILD_VERSION = ${JSON.stringify(version)};\nconst MEDIA_VERSION = ${JSON.stringify(mediaVersion)};\nconst PRECACHE_URLS = ${JSON.stringify(precache)};`;
await writeFile(new URL('sw.js', dist), source.replace('/* __BUILD_MANIFEST__ */', manifest));
console.log(`Service worker ${version}: ${precache.length} precached files; the selected title image warms after installation.`);
