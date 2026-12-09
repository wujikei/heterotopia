import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { compileScene, enterScene, loadStory, newGame, newProfile } from '../src/engine.ts';

const base = process.env.VN_TEST_URL;
const out = path.resolve('artifacts/new-sprites'); await mkdir(out, { recursive: true });
await loadStory('shenci'); await loadStory('overseas'); await loadStory('original');

const settings = { textSpeed: 0, reducedMotion: true, muted: true, showSprites: true };
function seeded(campaign, scene, beatId) {
  const profile = newProfile(campaign);
  const s = enterScene(newGame(profile), profile, scene);
  const beats = compileScene(scene, profile, s);
  const beat = beats.find(b => b.id === beatId);
  if (!beat) throw new Error(`${scene}: ${beatId} missing`);
  const prefix = `${campaign === 'shenci' ? 'shenci-r2' : campaign}.`;
  return { [`${prefix}profile`]: profile, [`${prefix}autosave`]: { ...s, beatId: beat.id } };
}

const browser = await chromium.launch();
const shots = [
  ['shenci-d-1-11:19:0', 'shenci-d-1-11', '水边的人-1-11', 'portrait-shuibian-walk'],
  ['shenci-d-1-12z:97:0', 'shenci-d-1-12z', '水边的人-1-12z', 'portrait-shuibian'],
  ['shenci-r-C-1a:14:0', 'shenci-r-C-1a', '令尹', 'portrait-lingyin'],
];
for (const [beatId, scene, label, expected] of shots) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  await context.addInitScript(({ campaign, seed, settings }) => {
    const prefix = 'heterotopia.v1.';
    localStorage.setItem(prefix + 'settings', JSON.stringify(settings));
    localStorage.setItem(prefix + 'campaign', JSON.stringify(campaign));
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(prefix + k, JSON.stringify(v));
  }, { campaign: 'shenci', seed: seeded('shenci', scene, beatId), settings });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /^续梦/ }).click();
  await page.locator('.app--play').waitFor();
  const hint = page.getByRole('button', { name: '知道了', exact: true });
  if (await hint.isVisible().catch(() => false)) await hint.click();
  await page.waitForTimeout(2600);
  const actual = await page.locator('[data-portrait]').first().getAttribute('data-portrait').catch(() => null);
  const box = await page.locator('.actor--active, .actor--pending').first().boundingBox().catch(() => null);
  await page.screenshot({ path: path.join(out, `${label}.png`) });
  console.log(label, '| portrait=', actual, '| expected=', expected, '| visible=', !!box);
  await context.close();
}
await browser.close();
