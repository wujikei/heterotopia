import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { campaignScenes, compileScene, enterScene, loadStory, newGame, newProfile } from '../src/engine.ts';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:4179/';
const browser = await chromium.launch({ executablePath: process.env.VN_CHROMIUM_EXE || undefined });
const errors = [];
await Promise.all(['shenci','overseas','original'].map(loadStory));
function routePage(campaign, sceneId, beatId) {
  const profile = newProfile(campaign);
  const state = enterScene(newGame(profile), profile, sceneId);
  assert.ok(compileScene(sceneId, profile, state).some(beat => beat.id === beatId), beatId);
  return { profile, state: { ...state, beatId } };
}
async function seededPage(viewport, campaign, sceneId, beatId) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  const { profile, state } = routePage(campaign, sceneId, beatId);
  const key = campaign === 'shenci' ? 'shenci-r2' : campaign;
  await context.addInitScript(({ key, profile, state }) => {
    localStorage.setItem('heterotopia.v1.campaign', JSON.stringify(key === 'shenci-r2' ? 'shenci' : 'overseas'));
    localStorage.setItem(`heterotopia.v1.${key}.profile`, JSON.stringify(profile));
    localStorage.setItem(`heterotopia.v1.${key}.autosave`, JSON.stringify(state));
    localStorage.setItem('heterotopia.v1.settings', JSON.stringify({ language: 'en', muted: true, textSpeed: 0, fontSize: 29, reducedMotion: true }));
  }, { key, profile, state });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.waitForFunction(() => document.documentElement.lang === 'en');
  return { context, page };
}

try {
  const archive = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await archive.addInitScript(() => {
    localStorage.setItem('heterotopia.v1.campaign', JSON.stringify('overseas'));
    localStorage.setItem('heterotopia.v1.settings', JSON.stringify({ muted: true }));
  });
  const page = await archive.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('?edition=archive-v6', base).href);
  await page.waitForFunction(() => document.querySelector('main')?.dataset.campaign === 'original');
  await page.locator('.campaign-selector').getByRole('button', { name: /沈辞/ }).click();
  await page.waitForFunction(() => document.querySelector('main')?.dataset.campaign === 'shenci');
  assert.equal(new URL(page.url()).searchParams.has('edition'), false);
  assert.equal(await page.locator('.campaign-selector button').count(), 2);
  await archive.close();

  const home = await seededPage({ width: 320, height: 568 }, 'overseas', 'modern-o-0-1', 'modern-o-0-1:2:0');
  try {
    const layout = await home.page.evaluate(() => {
      const box = selector => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      };
      return { bounds: ['.campaign-selector', '.home-main-menu', '.home-library', '.home-footer'].map(box), body: box('.home-body') };
    });
    assert.ok(layout.bounds.every(rect => rect.left >= 0 && rect.right <= 320 && rect.top >= 0 && rect.bottom <= 568), JSON.stringify(layout));
  } finally { await home.context.close(); }

  const hike = await seededPage({ width: 844, height: 390 }, 'shenci', 'shenci-m-4-5', 'shenci-m-4-5:3:0');
  try {
    await hike.page.locator('.continue-button').click();
    await hike.page.getByTestId('dialogue-text').waitFor();
    const reading = hike.page.locator('.dialogue-scroll');
    const initial = await reading.evaluate(element => ({ width: element.clientWidth, scroll: element.scrollHeight, client: element.clientHeight }));
    assert.ok(initial.width > 300, JSON.stringify(initial));
    assert.ok(initial.scroll > initial.client, JSON.stringify(initial));
    assert.ok(await hike.page.locator('.dialogue-footer').evaluate(element => element.getBoundingClientRect().bottom <= innerHeight + 1));
    await reading.focus();
    await hike.page.waitForFunction(() => document.activeElement === document.querySelector('.dialogue-scroll[tabindex]'));
    await hike.page.keyboard.press('PageDown');
    await hike.page.waitForFunction(() => document.querySelector('.dialogue-scroll')?.scrollTop > 0);
    const scrollState = await reading.evaluate(element => ({ top: element.scrollTop, tabIndex: element.tabIndex, active: document.activeElement === element, classes: element.className, height: element.clientHeight, scroll: element.scrollHeight, body: document.scrollingElement?.scrollTop }));
    assert.ok(scrollState.top > 0, `PageDown scrolls the long page rather than opening the backlog: ${JSON.stringify(scrollState)}`);
    await hike.page.getByRole('button', { name: '重听母亲这句' }).count().then(count => assert.equal(count, 0));
    await hike.page.screenshot({ path: 'artifacts/review-20261201/after/hike-landscape-en.png' });
  } finally { await hike.context.close(); }

  await loadStory('overseas');
  const scene = campaignScenes('overseas').find(item => compileScene(item.id, newProfile('overseas'), { choices: {}, inventory: [] }).some(beat => beat.kind === 'ending' && beat.ending === 'modern-home'));
  assert.ok(scene);
  const ending = compileScene(scene.id, newProfile('overseas'), { choices: {}, inventory: [] }).find(beat => beat.kind === 'ending' && beat.ending === 'modern-home');
  assert.ok(ending);
  const final = await seededPage({ width: 320, height: 568 }, 'overseas', scene.id, ending.id);
  try {
    await final.page.locator('.continue-button').click();
    await final.page.locator('.ending-screen').waitFor();
    const bounds = await final.page.evaluate(() => ['.ending-art-toggle','.ending-title','.ending-content blockquote','.ending-actions'].map(selector => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { selector, top: rect.top, bottom: rect.bottom, width: rect.width, viewport: innerHeight };
    }));
    assert.ok(bounds.every(rect => rect.top >= 0 && rect.bottom <= rect.viewport + 1), JSON.stringify(bounds));
    await final.page.screenshot({ path: 'artifacts/review-20261201/after/ending-phone-en.png' });
  } finally { await final.context.close(); }
  assert.deepEqual(errors, []);
  console.log('PASS archive selector, two main entries, 320px English title, 844×390 reading column, keyboard scrolling, and phone finale.');
} finally { await browser.close(); }
