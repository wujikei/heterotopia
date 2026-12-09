import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:5173';
const line = '还不起床吗，小辞？你爸过完早都出门了，你再磨蹭又该迟到哒。';
const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const settings = { textSpeed: 0, reducedMotion: true, muted: false, autoDelay: 10, musicVolume: 0, ambienceVolume: 0, sfxVolume: 1 };

async function start() {
  const requests = [];
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
  await context.addInitScript(settings => {
    localStorage.setItem('heterotopia.v1.campaign', JSON.stringify('shenci'));
    localStorage.setItem('heterotopia.v1.settings', JSON.stringify(settings));
    localStorage.setItem('heterotopia.v1.readingHint', 'true');
    const Base = window.Audio;
    window.__loadedAudio = [];
    window.Audio = class extends Base {
      constructor(src) { super(src); window.__loadedAudio.push(String(src)); }
    };
  }, settings);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => console.log('pageerror', error.message));
  page.on('response', response => { if (response.status() >= 400) console.log('http', response.status(), response.url()); });
  page.on('request', request => { const url = request.url(); if (/\/audio\/.*\.mp3/.test(url)) requests.push(decodeURIComponent(url.split('/audio/').pop())); });
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: /^启程$/ }).first().click();
  await page.waitForTimeout(1200);
  return { page, context, requests };
}

async function walkTo(page, text) {
  for (let i = 0; i < 120; i++) {
    const shown = await page.locator('.dialogue-text').first().getAttribute('aria-label').catch(() => null);
    if (shown === text) return true;
    await page.locator('.advance-surface').click({ position: { x: 10, y: 10 } }).catch(() => {});
    await page.waitForTimeout(220);
  }
  return false;
}

const first = await start();
const { page, context, requests } = first;
const options = await page.locator('.choice-option strong').allInnerTexts();
console.log('开场选项', options, '| 提示', await page.locator('.choice-prompt').innerText());
assert.deepEqual(options, ['方言版', '新版']);
await page.locator('.choice-option').nth(1).click();
await page.waitForTimeout(600);
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('heterotopia.v1.shenci-r2.autosave')));
console.log('选新版后', saved.sceneId, saved.beatId, JSON.stringify(saved.choices));

assert.ok(await walkTo(page, line), '没有走到母亲那句');
await page.waitForTimeout(1600);
const loaded = requests;
console.log('新版 · 母亲句', loaded.filter(src => src.includes('voice-')), '| 全部音频', loaded.length, '| 解锁提示', await page.locator('.sound-unlock-hint').count());
assert.ok(loaded.some(src => src.endsWith('voice-new/shenci-d-0-1-19-0.mp3')), '新版应载入新配音');
assert.ok(!loaded.some(src => src.startsWith('voice-shenci-mother')), '新版不应载入母亲原录音');
await context.close();

const second = await start();
assert.deepEqual(await second.page.locator('.choice-option strong').allInnerTexts(), ['方言版', '新版']);
await second.page.locator('.choice-option').nth(0).click();
await second.page.waitForTimeout(600);
assert.ok(await walkTo(second.page, line), '方言版没有走到母亲那句');
await second.page.waitForTimeout(1600);
const loaded2 = second.requests;
console.log('方言版 · 母亲句', loaded2.filter(src => src.includes('voice-')));
assert.ok(loaded2.some(src => src.endsWith('voice-shenci-mother-wake.mp3')), '方言版应载入母亲原录音');
assert.ok(!loaded2.some(src => src.startsWith('voice-new/')), '方言版不应载入新配音');
await second.context.close();

await browser.close();
console.log('配音包验收通过');
