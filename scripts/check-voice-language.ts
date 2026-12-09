import assert from 'node:assert/strict';
import { compileScene, newProfile } from '../src/engine.ts';
import { loadStory } from '../src/story.ts';
import { scoreFrame } from '../src/score.ts';
import { setVoiceLanguage, setVoicePack } from '../src/voicePack.ts';
import { shenciStart } from '../src/shenci.ts';

await loadStory('shenci');
await loadStory('overseas');

const files = (scene, beat) => {
  const frame = scoreFrame(scene, beat);
  return { cue: frame.cue, files: frame.events.filter(e => e.dialogue).flatMap(e => e.effects).map(e => e.file) };
};

const overseasBeat = (() => {
  const profile = newProfile('overseas');
  return compileScene('modern-o-0-1', profile, { choices: {}, inventory: [] }).find(b => b.kind === 'text' && b.id === 'modern-o-0-1:2:0');
})();
const shenciBeat = (() => {
  const profile = newProfile('shenci');
  return compileScene('shenci-d-0-1', profile, { choices: {}, inventory: [] }).find(b => b.kind === 'text' && b.speaker === '母亲');
})();
assert.ok(overseasBeat && shenciBeat);

setVoiceLanguage('zh');
setVoicePack('dialect');
console.log('zh/方言 沈辞母亲', files('shenci-d-0-1', shenciBeat));
setVoicePack('new');
console.log('zh/新版 沈辞母亲', files('shenci-d-0-1', shenciBeat));
console.log('zh 海外旁白', files('modern-o-0-1', overseasBeat));
assert.ok(files('modern-o-0-1', overseasBeat).files[0].startsWith('voice-zh-modern/'), '海外中文应取中文新配');
assert.ok(files('shenci-d-0-1', shenciBeat).files.every(f => !f.startsWith('voice-en-')), '中文界面不得出现英文配音');

setVoiceLanguage('en');
setVoicePack('new');
console.log('en 沈辞母亲', files('shenci-d-0-1', shenciBeat), '起点', shenciStart());
console.log('en 海外旁白', files('modern-o-0-1', overseasBeat));
assert.equal(shenciStart(), 'shenci-d-0-1', '英文版直接进清晨');
assert.ok(files('shenci-d-0-1', shenciBeat).files[0]?.startsWith('voice-en-shenci/'), '英文版沈辞线应取英文配音');
assert.ok(files('modern-o-0-1', overseasBeat).files[0]?.startsWith('voice-en-modern/'), '英文海外线应取英文配音');

setVoiceLanguage('ja');
console.log('ja 海外旁白', files('modern-o-0-1', overseasBeat), '起点', shenciStart());
assert.deepEqual(files('modern-o-0-1', overseasBeat).files, [], '日文版不得出现配音');
assert.deepEqual(files('shenci-d-0-1', shenciBeat).files, [], '日文版不得出现配音');

setVoiceLanguage('zh');
setVoicePack('dialect');
assert.equal(shenciStart(), 'shenci-d-0-0');
console.log('语言隔离自检通过');
