import { readFile, readdir, writeFile } from 'node:fs/promises';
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
const build = createHash('sha256');
const media = createHash('sha256');
const source = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
build.update(source);
for (const name of files.sort()) {
  const bytes = await readFile(new URL(name, dist));
  const digest = /^(?:audio|art|art-original)\//.test(name) ? media : build;
  digest.update(name + '\0' + bytes.length + '\0');
  digest.update(bytes);
}
const mediaVersion = media.digest('hex').slice(0, 12);
const version = build.update(mediaVersion).digest('hex').slice(0, 16);
const index = await readFile(new URL('index.html', dist), 'utf8');
const entryAssets = [...index.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map(match => match[1]);
// Other stories, locales and reading art are cached when actually used.
const precache = [
  'index.html', 'favicon.svg', ...new Set(entryAssets),
  'fonts/story-serif-ui.woff2', 'fonts/story-serif-ui-semibold.woff2',
];
if (!entryAssets.length) throw new Error('Could not find the built entry assets');
for (const name of precache) if (!files.includes(name)) throw new Error('Precache asset missing: ' + name);
const manifest = `const BUILD_VERSION = ${JSON.stringify(version)};\nconst MEDIA_VERSION = ${JSON.stringify(mediaVersion)};\nconst PRECACHE_URLS = ${JSON.stringify(precache)};`;
await writeFile(new URL('sw.js', dist), source.replace('/* __BUILD_MANIFEST__ */', manifest));
console.log(`Service worker ${version}: ${precache.length} precached files; the selected title image warms after installation.`);
