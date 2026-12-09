import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const base = process.env.VN_TEST_URL ?? 'http://127.0.0.1:4179/';
const baseline = process.env.VN_TEST_BASELINE_URL;
const output = new URL('../artifacts/loading/', import.meta.url);
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
await mkdir(output, { recursive: true });
const ready = page => page.getByRole('button', { name: '启程', exact: true });
const text = page => page.getByTestId('dialogue-text');

async function open(viewport, savedBeat) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  await context.addInitScript(beat => {
    localStorage.setItem('heterotopia.v1.campaign', '"shenci"');
    localStorage.setItem('heterotopia.v1.settings', JSON.stringify({
      textSpeed: 0, reducedMotion: true, autoDelay: 10,
    }));
    localStorage.setItem('heterotopia.v1.readingHint', 'true');
    if (beat) localStorage.setItem('heterotopia.v1.shenci-r2.autosave', JSON.stringify({
      version: 1, campaign: 'shenci', scriptRevision: 2,
      sceneId: beat.split(':')[0], beatId: beat, choices: { 'voice-pack': 'new' },
      history: [], inventory: [], cycle: 1,
    }));
  }, savedBeat);
  const page = await context.newPage();
  page.setDefaultTimeout(25_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { context, page, errors };
}

async function play(url, { slow = false, screenshot, check = false } = {}) {
  const { page, context, errors } = await open(slow ? { width: 390, height: 844 } : { width: 1440, height: 900 });
  try {
    const audio = [];
    const trace = [];
    for (const event of ['request', 'requestfinished', 'requestfailed']) page.on(event, request => {
      const file = new URL(request.url()).pathname;
      if (/\.(mp3|woff2|webp)$/.test(file)) trace.push([event, Math.round(performance.now()), file, request.failure()?.errorText]);
    });
    page.on('request', request => {
      const file = new URL(request.url()).pathname.split('/audio/')[1];
      if (file) audio.push(file);
    });
    if (slow) {
      const client = await context.newCDPSession(page);
      await client.send('Network.enable');
      await client.send('Network.emulateNetworkConditions', {
        offline: false, latency: 400, downloadThroughput: 175000, uploadThroughput: 90000,
      });
    }
    await page.addInitScript(() => {
      const beat = 'shenci-d-0-1:7:0';
      const observer = new MutationObserver(() => {
        if (!performance.getEntriesByName('voicePage').length &&
            document.querySelector('[data-beat-id="' + beat + '"]')) performance.mark('voicePage');
        if (document.querySelector('main')?.getAttribute('data-mother-speaking') === 'dialogue:' + beat) {
          performance.mark('voiceStart');
          observer.disconnect();
        }
      });
      observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-beat-id', 'data-mother-speaking'] });
    });
    const start = performance.now();
    await page.goto(url, { waitUntil: 'commit' });
    await ready(page).waitFor();
    const titleMs = Math.round(performance.now() - start);
    // Leave the same cold title dwell for both timings; a reader sees the title before playing.
    await page.waitForTimeout(650);
    const titleAudio = audio.length;
    if (check) assert.deepEqual(audio, []);
    const entry = performance.now();
    await ready(page).click();
    const choice = page.locator('.choice-option').filter({ hasText: '新版' });
    await choice.waitFor();
    const entryMs = Math.round(performance.now() - entry);
    await page.evaluate(() => document.querySelector('[data-testid="chapter-intro"]')?.click());
    await choice.click();
    await text(page).waitFor();
    for (let steps = 0; await text(page).getAttribute('data-beat-id') !== 'shenci-d-0-1:7:0'; steps++) {
      assert.ok(steps < 12, 'The opening must reach its first newly voiced line');
      const pageId = await text(page).getAttribute('data-beat-id');
      await page.keyboard.press('Space');
      await page.waitForFunction(id => document.querySelector('[data-testid="dialogue-text"]')?.dataset.beatId !== id, pageId);
      await page.waitForTimeout(205);
    }
    const voicePage = await page.evaluate(() => performance.getEntriesByName('voicePage')[0].startTime);
    let voiceMs = null;
    try {
      const started = await page.waitForFunction(() => performance.getEntriesByName('voiceStart')[0]?.startTime,
        null, { timeout: 5_500 });
      voiceMs = Math.max(0, Math.round(await started.jsonValue() - voicePage));
    } catch (error) {
      if (check) {
        if (process.env.VN_LOADING_DEBUG) console.log(JSON.stringify({ audio, trace, state: await page.locator('main').evaluate(el => ({ ...el.dataset })) }));
        throw error;
      }
    }
    if (check) {
      assert.ok(audio.includes('voice-new/shenci-d-0-1-7-0.mp3'));
      assert.deepEqual(errors, []);
    }
    if (screenshot) await page.screenshot({ path: fileURLToPath(new URL(screenshot, output)) });
    return { titleMs, entryMs, voiceMs, titleAudio };
  } finally { await context.close(); }
}

async function readWithStalledArt() {
  const beatId = 'shenci-d-0-2:4:0';
  const { page, context, errors } = await open({ width: 390, height: 844 }, beatId);
  let release;
  const held = new Promise(resolve => { release = resolve; });
  const artUrl = '**/art-original/home-morning.webp';
  try {
    await page.route(artUrl, async route => {
      await held;
      await route.continue().catch(() => {});
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    const currentArt = page.waitForRequest(artUrl);
    await page.getByRole('button', { name: /^续梦/ }).click();
    await text(page).waitFor({ timeout: 3_000 });
    assert.equal(await text(page).getAttribute('data-beat-id'), beatId);
    await currentArt;
    await page.keyboard.press('Space');
    await page.waitForFunction(id => document.querySelector('[data-testid="dialogue-text"]')?.dataset.beatId !== id, beatId);
    release();
    await page.locator('.scene-image--current[data-art="home-morning"]').waitFor();
    assert.deepEqual(errors, []);
  } finally {
    release();
    await context.close();
  }
}

try {
  if (baseline) {
    const samples = [];
    for (let i = 0; i < 3; i++) {
      samples.push({ baseline: await play(baseline, { slow: true }), optimized: await play(base, { slow: true }) });
    }
    const median = (key, field) => samples.map(sample => sample[key][field]).sort((a, b) => (a ?? Infinity) - (b ?? Infinity))[1];
    const metrics = ['titleMs', 'entryMs', 'voiceMs', 'titleAudio'];
    const summary = Object.fromEntries(metrics.map(field => [field, {
      baseline: median('baseline', field), optimized: median('optimized', field),
    }]));
    const report = { network: '400 ms RTT, 1.4 Mbps down, 390×844, fresh tab context for every run', summary, samples };
    await writeFile(new URL('comparison.json', output), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report));
  } else {
    console.log(await play(base, { check: true, screenshot: 'desktop-voice.png' }));
    console.log(await play(base, { check: true, slow: true, screenshot: 'mobile-voice.png' }));
    await readWithStalledArt();
    console.log('Cold title stays silent; new voice plays after selecting its pack; a stalled background cannot block a saved page or page turn.');
  }
} finally { await browser.close(); }
