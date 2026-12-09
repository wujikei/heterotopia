import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:5173';
const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });

async function open(campaign, language) {
  const requests = [];
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } });
  await context.addInitScript(([campaign, language]) => {
    localStorage.setItem('heterotopia.v1.campaign', JSON.stringify(campaign));
    localStorage.setItem('heterotopia.v1.settings', JSON.stringify({
      textSpeed: 0, reducedMotion: true, muted: false, autoDelay: 10,
      musicVolume: 0, ambienceVolume: 0, sfxVolume: 1, language,
    }));
    localStorage.setItem('heterotopia.v1.readingHint', 'true');
  }, [campaign, language]);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => console.log('pageerror', error.message));
  page.on('response', response => { if (response.status() >= 400) console.log('http', response.status(), response.url()); });
  page.on('request', request => {
    const url = decodeURIComponent(request.url());
    if (/\/audio\/.*\.mp3/.test(url)) requests.push(url.split('/audio/').pop());
  });
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: /^(启程|Set Out|旅立つ)$/ }).first().click();
  await page.waitForTimeout(2500);
  return { page, context, requests };
}

const voices = list => list.filter(name => name.includes('voice-'));

// 1 海外版 · 中文：开场那条旁白要用中文新配音
{
  const { page, context, requests } = await open('overseas', 'zh');
  const spoken = voices(requests);
  console.log('海外/中文 配音请求', spoken.slice(0, 4));
  assert.ok(spoken.some(name => name.startsWith('voice-zh-modern/modern-o-0-1-')), '海外中文应加载中文新配');
  assert.ok(!spoken.some(name => name.startsWith('voice-new/')), '海外线不应借沈辞线的录音');
  await context.close();
}

// 2 沈辞线 · 英文：没有方言/新版这一道选择，也不放中文配音
{
  const { page, context, requests } = await open('shenci', 'en');
  const options = await page.locator('.choice-option').count();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('heterotopia.v1.shenci-r2.autosave')));
  console.log('沈辞/英文 选项数', options, '| 起点', saved.sceneId, '| 配音', voices(requests));
  assert.equal(options, 0, '英文版不应出现方言/新版选择');
  assert.equal(saved.sceneId, 'shenci-d-0-1');
  assert.deepEqual(voices(requests), [], '英文版不应出现中文配音');
  await context.close();
}

// 3 海外版 · 英文：同样不放中文配音
{
  const { page, context, requests } = await open('overseas', 'en');
  console.log('海外/英文 配音请求', voices(requests));
  assert.deepEqual(voices(requests), [], '海外英文版不应出现中文配音');
  await context.close();
}

// 4 沈辞线 · 日文：任何语种的配音都不出现
{
  const { page, context, requests } = await open('shenci', 'ja');
  console.log('沈辞/日文 配音请求', voices(requests));
  assert.deepEqual(voices(requests), [], '日文版不应出现配音');
  await context.close();
}

await browser.close();
console.log('语言隔离验收通过');
