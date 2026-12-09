import { mkdir, writeFile } from 'node:fs/promises';
import { campaignScenes, compileScene, newProfile } from '../src/engine.ts';
import { loadStory } from '../src/story.ts';
import { englishPack } from '../src/englishPack.ts';
import { storyText } from '../src/localeText.ts';

const scenes = process.argv.slice(2);
const out = new URL('../artifacts/voices/', import.meta.url);
await mkdir(out, { recursive: true });

await loadStory('overseas');
const profile = newProfile('overseas');
for (const sceneId of scenes.length ? scenes : ['modern-o-0-1']) {
  const beats = compileScene(sceneId, profile, { choices: {}, inventory: [] }).filter(b => b.kind === 'text');
  const zh = beats.map(b => ({ id: b.id, speaker: b.speaker || '旁白', text: b.text }));
  const en = beats.map(b => ({ id: b.id, speaker: b.speaker || '旁白', text: storyText(b.id, b.text, englishPack) }));
  await writeFile(new URL(`${sceneId}-zh.json`, out), JSON.stringify(zh, null, 2) + '\n');
  await writeFile(new URL(`${sceneId}-en.json`, out), JSON.stringify(en, null, 2) + '\n');
  console.log(sceneId, 'zh', zh.length, 'en', en.length, '| untranslated', en.filter((e, i) => e.text === zh[i].text && /\p{Script=Han}/u.test(e.text)).length);
}
