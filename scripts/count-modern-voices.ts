import { writeFile } from 'node:fs/promises';
import { campaignScenes, compileScene, newProfile } from '../src/engine.ts';
import { loadStory } from '../src/story.ts';

await loadStory('overseas');
const profile = newProfile('overseas');
const scenes = campaignScenes('overseas').filter(scene => /^modern-o-0-/.test(scene.id));
const rows = [];
const skip = /^（[^）]*）$/;
for (const scene of scenes) {
  const beats = compileScene(scene.id, profile, { choices: {}, inventory: [] });
  const text = beats.filter(b => b.kind === 'text');
  const speakable = text.filter(b => !skip.test(b.text.trim()));
  const speakers = {};
  for (const b of speakable) speakers[b.speaker || '旁白'] = (speakers[b.speaker || '旁白'] ?? 0) + 1;
  rows.push({ scene: scene.id, title: scene.title, blocks: scene.blocks.length, text: text.length, speakable: speakable.length, speakers });
}
console.log(rows.map(r => `${r.scene} ${r.title} blocks=${r.blocks} text=${r.text} speakable=${r.speakable} ${JSON.stringify(r.speakers)}`).join('\n'));
console.log('total speakable', rows.reduce((n, r) => n + r.speakable, 0));
await writeFile(new URL('../artifacts/modern-o-0-beats.json', import.meta.url), JSON.stringify(rows, null, 2));
