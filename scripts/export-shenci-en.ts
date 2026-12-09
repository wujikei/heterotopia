import { mkdir, writeFile } from 'node:fs/promises';
import { campaignScenes, compileScene, newProfile } from '../src/engine.ts';
import { loadStory } from '../src/story.ts';
import { englishPack } from '../src/englishPack.ts';
import { storyText } from '../src/localeText.ts';

const out = new URL('../artifacts/voices/', import.meta.url);
await mkdir(out, { recursive: true });
await loadStory('shenci');
const profile = newProfile('shenci');
const scenes = campaignScenes('shenci').filter(s => /^shenci-d-0-\d+$/.test(s.id));
for (const scene of scenes) {
  const beats = compileScene(scene.id, profile, { choices: {}, inventory: [] }).filter(b => b.kind === 'text');
  const rows = beats.map(b => ({ id: b.id, speaker: b.speaker || '旁白', zh: b.text, text: storyText(b.id, b.text, englishPack) }));
  const kept = rows.filter(r => r.text.trim() && !/^（[^）]*）$/.test(r.zh.trim()));
  await writeFile(new URL(`${scene.id}-en.json`, out), JSON.stringify(kept, null, 2) + '\n');
  const counts = {};
  for (const r of kept) counts[r.speaker] = (counts[r.speaker] ?? 0) + 1;
  console.log(scene.id, 'lines', kept.length, JSON.stringify(counts));
}
