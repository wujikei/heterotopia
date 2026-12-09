import assert from 'node:assert/strict';
import test from 'node:test';
import { cgUnlocked, CGS } from '../src/data/cgs';
import { newProfile } from '../src/engine';
import { loadStory } from '../src/story';
import { fullyUnlocked } from '../src/unlock';

test('full notebook unlocks page-keyed V6 images and preserves earlier reading', async () => {
  await loadStory();
  const profile = fullyUnlocked({ ...newProfile(), read: ['legacy:page:0'] }, 'original');
  assert.ok(profile.read.includes('legacy:page:0'));
  assert.ok(profile.read.includes('B-13:8:2'));
  assert.ok(profile.read.includes('0-1:3:0'));
  const locked = CGS.filter(cg => !/^(?:modern|shenci)-/.test(cg.id) && !cgUnlocked(cg, profile));
  assert.deepEqual(locked.map(cg => cg.id), []);
});
