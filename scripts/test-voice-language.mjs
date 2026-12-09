import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:5173';
const browser = await chromium.launch({ args: ['--mute-audio'] });

try {
  for (const [campaign, language, expected] of [
    ['overseas', 'zh', 'voice-zh-modern/modern-o-0-1-2-0.mp3'],
    ['overseas', 'en', 'voice-en-modern/modern-o-0-1-2-0.mp3'],
    ['shenci', 'en', 'voice-en-shenci/shenci-d-0-1-7-0.mp3'],
    ['shenci', 'ja', null],
    ['overseas', 'de', null],
  ]) {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    try {
      await context.addInitScript(([campaign, language]) => {
        localStorage.setItem('heterotopia.v1.campaign', JSON.stringify(campaign));
        localStorage.setItem('heterotopia.v1.settings', JSON.stringify({
          textSpeed: 0, reducedMotion: true, language,
          musicVolume: 0, ambienceVolume: 0, sfxVolume: 1,
        }));
        localStorage.setItem('heterotopia.v1.readingHint', 'true');
      }, [campaign, language]);
      const page = await context.newPage();
      const requests = [], errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => {
        const file = new URL(request.url()).pathname.split('/audio/')[1];
        if (file?.startsWith('voice-')) requests.push(file);
      });
      await page.goto(base);
      if (language !== 'zh') await page.locator('html[data-language="' + language + '"]').waitFor({ state: 'attached' });
      await page.locator('.start-button').click();
      if (campaign === 'overseas') {
        const next = page.locator('.overseas-opening__footer .gold-button');
        await next.click();
        await page.locator('.overseas-opening__traditions').waitFor();
        await next.click();
      }
      await page.getByTestId('dialogue-text').waitFor();
      await page.evaluate(() => document.querySelector('[data-testid="chapter-intro"]')?.click());
      const opening = campaign === 'shenci' ? 'shenci-d-0-1' : 'modern-o-0-1';
      const voiceId = campaign === 'shenci' ? opening + ':7:0' : opening + ':2:0';
      const text = page.getByTestId('dialogue-text');
      assert.ok((await text.getAttribute('data-beat-id')).startsWith(opening + ':'));
      for (let steps = 0; await text.getAttribute('data-beat-id') !== voiceId; steps++) {
        assert.ok(steps < 12, opening);
        const beat = await text.getAttribute('data-beat-id');
        await page.keyboard.press('Space');
        await page.waitForFunction(id => document.querySelector('[data-testid="dialogue-text"]')?.dataset.beatId !== id, beat);
        await page.waitForTimeout(205);
      }
      if (expected) {
        await page.locator('main[data-mother-speaking="dialogue:' + voiceId + '"]').waitFor();
        assert.ok(requests.includes(expected), requests.join(', '));
        assert.ok(requests.every(request => request.startsWith(expected.split('/')[0] + '/')), requests.join(', '));
        await page.locator('.mother-voice-replay').waitFor();
      } else assert.deepEqual(requests, []);
      assert.deepEqual(errors, []);
      console.log(campaign, language, expected ?? 'no voice');
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
