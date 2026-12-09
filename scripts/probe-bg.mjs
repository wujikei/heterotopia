import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { compileScene, enterScene, loadStory, newGame, newProfile } from '../src/engine.ts';

const base = process.env.VN_TEST_URL;
const out = path.resolve('artifacts/bg-check'); await mkdir(out, { recursive: true });
await loadStory('shenci'); await loadStory('overseas'); await loadStory('original');

const settings = { textSpeed: 0, reducedMotion: true, muted: true, showSprites: true };
function seeded(campaign, scene, minBlock) {
  const profile = newProfile(campaign);
  const s = enterScene(newGame(profile), profile, scene);
  const beats = compileScene(scene, profile, s);
  const beat = beats.find(b => Number(b.id.split(':')[1]) >= minBlock);
  if (!beat) throw new Error(`${scene}: no beat >= block ${minBlock}`);
  const prefix = `${campaign === 'shenci' ? 'shenci-r2' : campaign}.`;
  return { prefix, seed: { [`${prefix}profile`]: profile, [`${prefix}autosave`]: { ...s, beatId: beat.id } } };
}

const browser = await chromium.launch();
const shots = [
  ['shenci-d-1-11', 2, '01-雨夜问石林'],
  ['shenci-d-1-12b', 1, '02-第二夜薄雾'],
  ['shenci-d-1-9', 104, '03-朔夜火熄'],
  ['shenci-d-1-5', 19, '04-镇上陶摊'],
  ['shenci-d-1-6', 2, '05-鱼摊'],
  ['shenci-r-B-6', 0, '06-宫廷幕与灯'],
];
for (const [scene, minBlock, label] of shots) {
  const { seed } = seeded('shenci', scene, minBlock);
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  await context.addInitScript(({ seed, settings }) => {
    const prefix = 'heterotopia.v1.';
    localStorage.setItem(prefix + 'settings', JSON.stringify(settings));
    localStorage.setItem(prefix + 'campaign', JSON.stringify('shenci'));
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(prefix + k, JSON.stringify(v));
  }, { seed, settings });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /^续梦/ }).click();
  await page.locator('.app--play').waitFor();
  const hint = page.getByRole('button', { name: '知道了', exact: true });
  if (await hint.isVisible().catch(() => false)) await hint.click();
  await page.waitForTimeout(2600);
  const bg = await page.locator('[data-background]').first().getAttribute('data-background').catch(() => null);
  await page.screenshot({ path: path.join(out, `${label}.png`) });
  console.log(label, '| bg=', bg);
  await context.close();
}
await browser.close();
