import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { compileScene, enterScene, newGame, newProfile, SCENES } from '../src/engine.ts';
import { loadStory } from '../src/story.ts';

await loadStory();
await loadStory('shenci');

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:4173/heterotopia/';
const name = process.env.VN_TEST_BROWSER || 'chromium';
const browser = await ({ chromium, firefox, webkit }[name]).launch({ headless: true, ...(name === 'chromium' ? { args: ['--autoplay-policy=document-user-activation-required', ...(/^https:/.test(base) ? ['--no-proxy-server'] : [])] } : {}) });
const output = new URL(`../artifacts/audio-${name}/`, import.meta.url);
await mkdir(output, { recursive: true });
const contexts = [], errors = [], checks = [];
const screenshot = file => fileURLToPath(new URL(file, output));

// Tests use fresh, disposable profiles and explicitly synthetic story progress.
// Observers are injected only into these test pages, never into the shipped game.
async function open(fixture, forceMedia = false, muted = false, deviceBrowser = browser) {
  const gateAutoplay = name === 'chromium' && deviceBrowser === browser;
  const context = await deviceBrowser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  contexts.push(context);
  await context.addInitScript(({ fixture: data, forceMedia, muted, gateAutoplay, traceRamps }) => {
    if (!sessionStorage.getItem('synthetic-audio-test')) {
      localStorage.setItem('heterotopia.v1.settings', JSON.stringify({ textSpeed: 0, reducedMotion: true, muted, musicVolume: 45, ambienceVolume: 38, sfxVolume: 55 }));
      if (data) {
        const campaign = data.profile.campaign ?? 'original';
        const prefix = campaign === 'shenci' ? 'heterotopia.v1.shenci-r2.' : campaign === 'overseas' ? 'heterotopia.v1.overseas.' : 'heterotopia.v1.';
        localStorage.setItem('heterotopia.v1.campaign', JSON.stringify(campaign));
        localStorage.setItem(prefix + 'profile', JSON.stringify(data.profile));
        localStorage.setItem(prefix + 'autosave', JSON.stringify(data.state));
      }
      sessionStorage.setItem('synthetic-audio-test', 'true');
    }
    if (forceMedia) {
      Object.defineProperty(window, 'AudioContext', { configurable: true, value: undefined });
      Object.defineProperty(window, 'webkitAudioContext', { configurable: true, value: undefined });
    }
    // CI Chromium permits Web Audio on loopback even with the strict flag.
    // Add a *more restrictive* test-only policy: real contexts are suspended,
    // and resume/play are rejected until a trusted pointer/key gesture.
    // The permitted-autoplay device below does not install this boundary.
    if (gateAutoplay) {
      let activated = false;
      const contexts = new Set();
      for (const event of ['pointerdown', 'keydown']) document.addEventListener(event, input => {
        if (input.isTrusted) {
          activated = true;
          // Native browsers can also release a pending page-load resume before
          // click, even when our global activation listener leaves controls alone.
          for (const context of contexts) void context.resume();
        }
      }, true);
      const Original = window.AudioContext ?? window.webkitAudioContext;
      if (Original) {
        class GestureContext extends Original {
          constructor(...args) { super(...args); contexts.add(this); void super.suspend(); }
          get state() { return activated ? super.state : 'suspended'; }
          resume() { return activated ? super.resume() : Promise.reject(new DOMException('Test policy requires a trusted gesture', 'NotAllowedError')); }
        }
        Object.defineProperty(window, 'AudioContext', { configurable: true, value: GestureContext });
      }
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function(...args) {
        return activated ? play.apply(this, args) : Promise.reject(new DOMException('Test policy requires a trusted gesture', 'NotAllowedError'));
      };
    }
    const trace = window.__audioTest = { requests: [], starts: [], stops: [], gains: [], ramps: [], contexts: [], buffers: [], media: [], mediaElements: [] };
    const files = new WeakMap(), decoded = new WeakMap();
    const fetchOriginal = window.fetch;
    window.fetch = async (...args) => {
      const url = String(args[0]);
      if (url.includes('.mp3')) trace.requests.push(url.split('/').at(-1));
      const response = await fetchOriginal(...args), original = response.arrayBuffer.bind(response);
      response.arrayBuffer = async () => { const bytes = await original(); files.set(bytes, url.split('/').at(-1)); return bytes; };
      return response;
    };
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (Context) {
      const proto = Context.prototype;
      const resume = proto.resume;
      proto.resume = function(...args) {
        if (!trace.contexts.includes(this)) trace.contexts.push(this);
        return resume.apply(this, args);
      };
      const decode = proto.decodeAudioData, createSource = proto.createBufferSource, createGain = proto.createGain;
      proto.decodeAudioData = function(bytes) {
        if (!trace.contexts.includes(this)) trace.contexts.push(this);
        const file = files.get(bytes);
        return decode.call(this, bytes).then(buffer => {
          decoded.set(buffer, file);
          trace.buffers.push({ file, seconds: buffer.duration, bytes: buffer.length * buffer.numberOfChannels * 4 });
          return buffer;
        });
      };
      proto.createGain = function() { const gain = createGain.call(this); trace.gains.push(gain); return gain; };
      if (traceRamps) {
        const ramp = AudioParam.prototype.linearRampToValueAtTime;
        AudioParam.prototype.linearRampToValueAtTime = function(value, at) {
          trace.ramps.push({ gain: trace.gains.findIndex(gain => gain.gain === this), value, at });
          return ramp.call(this, value, at);
        };
      }
      proto.createBufferSource = function() {
        const source = createSource.call(this), start = source.start.bind(source), stop = source.stop.bind(source), context = this;
        let gain = -1;
        const connect = source.connect.bind(source);
        source.connect = (destination, ...args) => { gain = trace.gains.indexOf(destination); return connect(destination, ...args); };
        let record;
        source.start = (...args) => {
          record = { file: decoded.get(source.buffer), loop: source.loop, at: context.currentTime, when: args[0] ?? 0, offset: args[1] ?? 0, ended: false, gain };
          trace.starts.push(record); return start(...args);
        };
        source.stop = (...args) => { trace.stops.push({ file: decoded.get(source.buffer), at: context.currentTime, when: args[0] ?? 0 }); return stop(...args); };
        source.addEventListener('ended', () => { if (record) record.ended = true; });
        return source;
      };
    }
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      trace.media.push(this.src);
      if (!trace.mediaElements.includes(this)) trace.mediaElements.push(this);
      return play.call(this);
    };
  }, { fixture, forceMedia, muted, gateAutoplay, traceRamps: name === 'chromium' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && !response.url().includes('favicon.ico')) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(fixture?.profile.campaign ? base : new URL('?edition=archive-v6', base).href);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const count = (page, file) => page.evaluate(file => window.__audioTest.starts.filter(item => item.file === file).length, file);
const waitFor = (page, file) => page.waitForFunction(file => window.__audioTest.starts.some(item => item.file === file), file);
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('heterotopia.v1.autosave')));
async function closeIntro(page) { await page.evaluate(() => document.querySelector('[data-testid="chapter-intro"]')?.click()); }
async function turnPage(page) {
  // Model deliberate reading; repeated inputs within 180ms are now ignored.
  await page.waitForTimeout(200);
  const before = (await saved(page)).beatId;
  await page.getByRole('button', { name: '继续', exact: true }).click();
  await page.waitForFunction(before => JSON.parse(localStorage.getItem('heterotopia.v1.autosave')).beatId !== before, before);
}

async function deliberateActivate(page, control, keyboard = false) {
  if (keyboard) { await control.focus(); await page.keyboard.down('Space'); }
  else { const box = await control.boundingBox(); assert.ok(box); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); }
  // A human can hold a button while AudioContext.resume resolves and React rerenders.
  await page.waitForTimeout(600);
  if (keyboard) await page.keyboard.up('Space'); else await page.mouse.up();
}

try {
  if (name === 'chromium') {
    for (const keyboard of [false, true]) {
      const cold = await open();
      const enable = cold.getByRole('button', { name: '点击开启声音', exact: true });
      await enable.waitFor();
      await deliberateActivate(cold, enable, keyboard);
      await waitFor(cold, 'music-river-home.mp3');
      await cold.waitForTimeout(400);
      const state = await cold.evaluate(() => ({ settings: JSON.parse(localStorage.getItem('heterotopia.v1.settings')), contexts: window.__audioTest.contexts.map(context => context.state), gains: window.__audioTest.gains.slice(0, 3).map(gain => gain.gain.value), label: document.querySelector('.header-tools button')?.getAttribute('aria-label') }));
      await writeFile(new URL(`cold-first-${keyboard ? 'keyboard' : 'pointer'}.json`, output), JSON.stringify(state, null, 2));
      assert.equal(state.settings.muted, false, 'First enable gesture must not turn into mute between pointer/key down and click');
      await cold.getByRole('button', { name: '静音', exact: true }).waitFor();
      await cold.getByRole('button', { name: '听水集', exact: true }).click();
      await cold.getByRole('button', { name: '暂停试听', exact: true }).waitFor();
      assert.equal(await cold.locator('.music-track--selected .lucide-pause').count(), 1);
      assert.equal(await count(cold, 'music-river-home.mp3'), 1);
      await cold.screenshot({ path: screenshot(`cold-first-${keyboard ? 'keyboard' : 'pointer'}-room.png`) });
      // Exercise the same transition on the room's mute and transport controls.
      for (const kind of ['mute', 'play']) {
        await cold.evaluate(() => window.__audioTest.contexts[0].suspend());
        await cold.getByRole('button', { name: '点击开启试听声音', exact: true }).waitFor();
        const control = cold.getByRole('button', { name: kind === 'mute' ? '点击开启试听声音' : '播放《循水归来》', exact: true });
        await deliberateActivate(cold, control, keyboard);
        await cold.getByRole('button', { name: '暂停试听', exact: true }).waitFor();
        assert.equal(await cold.evaluate(() => JSON.parse(localStorage.getItem('heterotopia.v1.settings')).muted), false);
        assert.equal(await count(cold, 'music-river-home.mp3'), 1, 'Unlock an existing suspended voice without starting another source');
      }
      await cold.close();
    }
    checks.push('Cold first pointer/Space enable preserves intent through delayed click; title and room controls never self-mute/pause during unlock');
  }
  const page = await open();
  if (name === 'chromium') {
    console.log('Strict startup device state', await page.evaluate(() => ({ contexts: window.__audioTest.contexts.map(context => context.state), sources: window.__audioTest.starts.length, hint: document.querySelector('.sound-unlock-hint')?.textContent })));
    assert.equal(await page.evaluate(() => window.__audioTest.starts.length), 0, 'Strict autoplay must not report/start a Web Audio source');
    await page.locator('.sound-unlock-hint').waitFor();
    assert.equal(await page.locator('.sound-unlock-hint').innerText(), '点击开启声音');
    const blocked = await page.evaluate(() => window.__audioTest.contexts.map(context => context.state));
    assert.deepEqual(blocked, [], 'The title does not initialize audio before a gesture');
    // A keyboard event targeted at body must also unlock; it does not bubble through <main>.
    await page.keyboard.press('Shift');
    await waitFor(page, 'music-river-home.mp3');
    assert.equal(await count(page, 'music-river-home.mp3'), 1);
    checks.push('Restricted test device blocks no-gesture startup; first trusted body key unlocks the real title source exactly once');
    const muted = await open(undefined, false, true);
    await muted.keyboard.press('Shift');
    assert.equal(await muted.evaluate(() => window.__audioTest.starts.length), 0);
    assert.equal(await muted.locator('.sound-unlock-hint').count(), 0);
    await muted.reload();
    assert.equal(await muted.evaluate(() => JSON.parse(localStorage.getItem('heterotopia.v1.settings')).muted), true);
    await muted.close();
    checks.push('Persisted mute survives startup, first gesture and reload');
  }
  await page.getByRole('button', { name: '启程', exact: true }).click();
  await page.locator('.game-screen').waitFor();
  await closeIntro(page);
  const webAudio = await page.evaluate(() => !!(window.AudioContext ?? window.webkitAudioContext));
  if (webAudio) {
    await waitFor(page, 'music-under-current.mp3');
    await waitFor(page, 'sfx-hull.mp3');
    const opening = await count(page, 'sfx-hull.mp3');
    await turnPage(page);
    await turnPage(page);
    assert.equal(await count(page, 'sfx-hull.mp3'), opening, 'Paragraphs must not replay their sound cue');
    for (let i = 0; i < 25 && Number((await saved(page)).beatId.split(':')[1]) < 6; i++) await turnPage(page);
    await waitFor(page, 'sfx-alarm.mp3');
    await waitFor(page, 'music-paper-note.mp3');
    const alarmCount = await count(page, 'sfx-alarm.mp3');
    await turnPage(page);
    await page.waitForTimeout(200);
    assert.equal(await count(page, 'sfx-alarm.mp3'), alarmCount);
    assert.ok(await page.evaluate(() => window.__audioTest.stops.some(item => item.file === 'music-under-current.mp3')));
    checks.push('Gesture unlock, stable paragraph cues, alarm cutoff and score change');

    await page.getByRole('button', { name: '静音', exact: true }).click();
    // Idle Web Audio nodes can expose the last processed AudioParam value.
    // A tiny, isolated DC probe keeps all buses rendering during this assertion.
    await page.evaluate(() => {
    const trace = window.__audioTest, probe = trace.contexts[0].createConstantSource();
      probe.offset.value = .00001;
      trace.gains.slice(0, 3).forEach(gain => probe.connect(gain));
      probe.start(); trace.muteProbe = probe;
    });
    await page.waitForFunction(() => window.__audioTest.gains.slice(0, 3).every(gain => gain.gain.value < .002), undefined, { timeout: 5000 });
    const muted = await page.evaluate(() => window.__audioTest.gains.slice(0, 3).map(gain => gain.gain.value));
    await page.evaluate(() => { window.__audioTest.muteProbe.stop(); window.__audioTest.muteProbe.disconnect(); });
    assert.ok(muted.every(value => value < .002), `All three buses must mute: ${muted}`);
    await page.getByRole('button', { name: '开启声音', exact: true }).click();
    checks.push('Global mute controls music, ambience and effects');
  }

  await page.getByRole('button', { name: '打开菜单', exact: true }).click();
  await page.getByRole('button', { name: '阅读设置', exact: true }).click();
  await page.getByRole('slider', { name: '音效音量', exact: true }).fill('17');
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  const snapshot = await saved(page);
  await page.reload();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('heterotopia.v1.settings')).sfxVolume), 17);
  await page.getByRole('button', { name: /^续梦/ }).click();
  if (webAudio) { await waitFor(page, 'music-paper-note.mp3'); assert.equal(await count(page, 'sfx-alarm.mp3'), 0, 'Loading a save must not replay its alarm'); }
  assert.equal((await saved(page)).beatId, snapshot.beatId);
  checks.push('Separate SFX volume persists; save loading suppresses action sounds');

  await page.getByRole('button', { name: '打开菜单' }).click();
  await page.getByRole('button', { name: /回到标题/ }).click();
  await page.getByRole('button', { name: /再点一次，回到标题/ }).click();
  await page.getByRole('button', { name: '听水集', exact: true }).click();
  if (webAudio) {
    await waitFor(page, 'music-river-home.mp3');
    await page.getByRole('button', { name: '暂停试听', exact: true }).waitFor();
    assert.equal(await page.locator('.music-track--selected .lucide-pause').count(), 1, 'Row and main player must immediately reflect scene playback');
    const startsBeforeRoom = await count(page, 'music-river-home.mp3');
    await page.getByRole('button', { name: '关闭', exact: true }).click();
    await page.getByRole('button', { name: '听水集', exact: true }).click();
    await page.getByRole('button', { name: '暂停试听', exact: true }).waitFor();
    assert.equal(await count(page, 'music-river-home.mp3'), startsBeforeRoom, 'Opening/closing the room must not restart the scene score');
    await page.waitForTimeout(800);
    const beforePause = await page.getByRole('progressbar', { name: '试听进度' }).getAttribute('value');
    await page.getByRole('button', { name: '暂停试听', exact: true }).click();
    await page.waitForTimeout(500);
    const paused = Number(await page.getByRole('progressbar', { name: '试听进度' }).getAttribute('value'));
    await page.waitForTimeout(400);
    assert.equal(Number(await page.getByRole('progressbar', { name: '试听进度' }).getAttribute('value')), paused);
    assert.ok(paused >= Number(beforePause));
    await page.getByRole('slider', { name: '试听位置', exact: true }).fill('20');
    await page.waitForFunction(() => Number(document.querySelector('progress[aria-label="试听进度"]')?.getAttribute('value')) === 20);
    await page.getByRole('button', { name: '播放《循水归来》', exact: true }).click();
    await page.waitForFunction(paused => Number(document.querySelector('progress[aria-label="试听进度"]')?.getAttribute('value')) > paused, paused, { timeout: 5000 });
  }
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: '下载此曲' }).click();
  const download = await downloading;
  assert.ok(download.suggestedFilename().endsWith('循水归来.mp3'));
  assert.equal(await download.failure(), null);
  await page.screenshot({ path: screenshot('01-listening-room-desktop.png') });
  for (const [label, width, height] of [['mobile', 390, 844], ['small-phone', 320, 700], ['landscape', 844, 390], ['tablet', 820, 1180]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(200);
    const bounds = await page.evaluate(() => {
      const player = document.querySelector('.music-player').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth > innerWidth, top: player.top, bottom: player.bottom, height: innerHeight, width: innerWidth };
    });
    assert.equal(bounds.overflow, false, JSON.stringify(bounds));
    assert.ok(bounds.top >= 0 && bounds.bottom <= height + 1, JSON.stringify(bounds));
    assert.equal(await page.locator('.music-play').isVisible(), true);
    await page.screenshot({ path: screenshot(`02-listening-room-${label}.png`) });
  }
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  checks.push('Listening room play/pause/resume, MP3 download and responsive controls');

  if (webAudio) {
    const syntheticProfile = { ...newProfile(), visited: SCENES.map(item => item.id), endings: ['blade', 'mercy', 'leave', 'names', 'kunlun', 'home'], oldNames: true };
    const syntheticState = newGame(syntheticProfile);
    syntheticProfile.read = SCENES.flatMap(scene => compileScene(scene.id, syntheticProfile, syntheticState).map(beat => beat.id));
    const race = await open({ state: syntheticState, profile: syntheticProfile });
    await race.route('**/audio/music-hearth.mp3', async route => { await new Promise(resolve => setTimeout(resolve, 1100)); await route.continue(); });
    await race.getByRole('button', { name: '听水集', exact: true }).click();
    await race.getByRole('button', { name: '试听《灶火未凉》', exact: true }).click();
    await race.getByRole('button', { name: '试听《把船撑向远方》', exact: true }).click();
    await waitFor(race, 'music-river-journey.mp3');
    await race.waitForTimeout(1500);
    assert.equal(await count(race, 'music-hearth.mp3'), 0, 'A late decoded track must not replace the newer selection');
    await race.getByRole('button', { name: '关闭', exact: true }).click();
    await race.getByRole('button', { name: /^续梦/ }).click();
    await closeIntro(race);
    await waitFor(race, 'music-under-current.mp3');
    const start = await race.evaluate(() => window.__audioTest.starts.length);
    await race.getByRole('button', { name: '快进', exact: true }).click();
    await race.waitForTimeout(900);
    const during = await race.evaluate(start => window.__audioTest.starts.slice(start).filter(item => item.file?.startsWith('sfx-')), start);
    assert.deepEqual(during, [], 'Read-skip must suppress narrative and page sounds');
    await race.getByRole('button', { name: '快进', exact: true }).click();
    await race.waitForTimeout(5200);
    const loops = await race.evaluate(() => window.__audioTest.starts.filter(item => item.loop && !item.ended));
    assert.ok(loops.filter(item => item.file?.startsWith('music-')).length <= 1, JSON.stringify(loops));
    assert.ok(loops.filter(item => item.file?.startsWith('amb-')).length <= 2, JSON.stringify(loops));
    checks.push('Delayed-load cancellation, fast-forward silence and retired-loop cleanup');
    if (name === 'chromium') {
      const media = await open(undefined, true);
      await media.evaluate(() => {
        const original = HTMLMediaElement.prototype.play;
        window.__syntheticMediaBlocked = true;
        HTMLMediaElement.prototype.play = function() {
          if (window.__syntheticMediaBlocked && this.src.includes('music-')) {
            return Promise.reject(new DOMException('Isolated synthetic autoplay block', 'NotAllowedError'));
          }
          return original.call(this);
        };
      });
      await media.getByRole('button', { name: '听水集', exact: true }).click();
      await media.waitForFunction(() => document.querySelector('.music-player-note')?.textContent === '点击开启声音');
      await media.evaluate(() => { window.__syntheticMediaBlocked = false; });
      await media.getByRole('button', { name: '试听《循水归来》', exact: true }).click();
      await media.waitForFunction(() => window.__audioTest.mediaElements.some(element => element.src.includes('music-river-home.mp3') && !element.paused && element.currentTime > .2 && element.volume > 0));
      await media.getByRole('button', { name: '暂停试听', exact: true }).click();
      await media.waitForTimeout(850);
      assert.ok(await media.evaluate(() => window.__audioTest.mediaElements.filter(element => element.src.includes('music-river-home.mp3')).every(element => element.paused)));
      await media.getByRole('button', { name: '播放《循水归来》', exact: true }).click();
      await media.waitForFunction(() => window.__audioTest.mediaElements.some(element => element.src.includes('music-river-home.mp3') && !element.paused && element.currentTime > .3 && element.volume > 0));
      await media.getByRole('button', { name: '静音试听', exact: true }).click();
      await media.waitForTimeout(100);
      const mutedMedia = await media.evaluate(() => window.__audioTest.mediaElements.filter(element => !element.paused).map(element => element.volume));
      assert.ok(mutedMedia.length > 0);
      assert.ok(mutedMedia.every(volume => volume === 0), JSON.stringify(mutedMedia));
      await media.getByRole('button', { name: '开启试听声音', exact: true }).click();
      await media.getByRole('button', { name: '关闭', exact: true }).click();
      await media.locator('.home-title').waitFor();
      checks.push('Native media fallback actually plays, pauses, resumes and mutes when Web Audio is absent');
    }
  } else {
    checks.push('No Web Audio: media fallback or graceful silent reading, with functional settings and listening-room download');
  }
  if (name === 'chromium') {
    await loadStory('overseas');
    const crossingProfile = newProfile('overseas');
    const crossingState = { ...enterScene(newGame(crossingProfile), crossingProfile, 'modern-o-0-2'), beatId: 'modern-o-0-2:25:0' };
    const crossing = await open({ profile: crossingProfile, state: crossingState });
    try {
      let releaseRitual;
      const heldRitual = new Promise(resolve => { releaseRitual = resolve; });
      await crossing.route('**/audio/music-ritual.mp3', async route => {
        await heldRitual;
        await route.continue().catch(() => {});
      });
      await crossing.getByRole('button', { name: /^续梦/ }).click();
      await waitFor(crossing, 'music-modern-question.mp3');
      for (const id of ['modern-o-0-2:26:0', 'modern-o-0-2:27:0', 'modern-o-0-2:28:0', 'modern-o-0-2:29:0']) {
        await crossing.waitForTimeout(200);
        await crossing.keyboard.press('ArrowRight');
        await crossing.locator(`[data-beat-id="${id}"]`).waitFor();
      }
      await crossing.getByRole('button', { name: '打开菜单', exact: true }).click();
      await crossing.getByRole('button', { name: '听水集', exact: true }).click();
      assert.match(await crossing.locator('.music-cover-status').innerText(), /本段无配乐/);
      assert.equal(await crossing.locator('.music-track--selected, .music-seek').count(), 0);
      await crossing.getByRole('button', { name: '关闭', exact: true }).click();
      await crossing.waitForTimeout(200);
      await crossing.keyboard.press('ArrowRight');
      await crossing.locator('[data-beat-id="modern-o-0-3:2:0"]').waitFor();
      await crossing.waitForFunction(() => window.__audioTest.starts.find(voice => voice.file === 'music-modern-question.mp3')?.ended);
      assert.equal(await count(crossing, 'music-ritual.mp3'), 0, 'The target is still held');
      await crossing.getByRole('button', { name: '打开菜单', exact: true }).click();
      await crossing.getByRole('button', { name: '听水集', exact: true }).click();
      await crossing.getByRole('heading', { name: '高台千灯', exact: true }).waitFor();
      assert.match(await crossing.locator('.music-cover-status').innerText(), /曲子正沿水声而来/);
      releaseRitual();
      await waitFor(crossing, 'music-ritual.mp3');
      await crossing.waitForFunction(() => document.querySelector('.music-cover-status')?.textContent.includes('当前场景配乐'));
      assert.equal(await count(crossing, 'music-paper-note.mp3'), 0);
      assert.equal(await count(crossing, 'music-ritual.mp3'), 1);
      await crossing.getByRole('button', { name: '关闭', exact: true }).click();
      await crossing.waitForTimeout(200);
      await crossing.keyboard.press('ArrowRight');
      await crossing.locator('[data-beat-id="modern-o-0-3:3:0"]').waitFor();
      assert.equal(await count(crossing, 'music-ritual.mp3'), 1, 'The following page keeps the rite at the same playback position');
      await crossing.screenshot({ path: screenshot('overseas-chu-arrival.png') });
      await crossing.getByRole('button', { name: '打开菜单', exact: true }).click();
      await crossing.getByRole('button', { name: '听水集', exact: true }).click();
      await crossing.getByRole('heading', { name: '高台千灯', exact: true }).waitFor();
      await crossing.screenshot({ path: screenshot('overseas-chu-ritual-score.png') });
    } finally { await crossing.context().close(); }
    checks.push('The first Chu scene clears the dorm score while the ritual is loading and the listening room shows the incoming cue');

    const cues = [
      ['modern-o-2-1:2:0', 'chu-night-river', '七夜问河'],
      ['modern-k-D-5:1:0', 'chu-storm', '风囊开了'],
      ['modern-o-4-1:23:0', 'modern-return', '留一碗面', { effect: 'dorm-bowl', gain: .24, release: .72 }],
      ['modern-o-4-2:10:0', 'modern-untranslated', '留白里的「何」'],
      ['modern-o-5-6:4:0', 'modern-ascent', '从这里上去'],
      ['modern-o-5-7:16:0', 'modern-afterglow', '半规落日', { effect: 'camera-shutter', gain: .20, release: .76 }],
    ];
    for (const [beatId, id, title, foley] of cues) {
      const profile = newProfile('overseas');
      const state = { ...enterScene(newGame(profile), profile, beatId.split(':')[0]), beatId };
      const sample = await open();
      const file = `music-${id}.mp3`;
      let releasePhoto;
      try {
        if (foley?.effect === 'camera-shutter') {
          const held = new Promise(resolve => { releasePhoto = resolve; });
          await sample.route('**/art-original/cg-modern-photo-user.webp', async route => {
            await held;
            await route.continue();
          });
        }
        await sample.getByRole('button', { name: /林越.*现代新卷/ }).click();
        await sample.getByRole('button', { name: '阅读设置', exact: true }).click();
        const save = { format: 'heterotopia-save', version: 1, profile, state, slots: [] };
        await sample.locator('input[type=file]').setInputFiles({ name: 'modern-audio-test.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(save)) });
        await sample.getByRole('button', { name: '关闭提示', exact: true }).click();
        await sample.keyboard.press('Escape');
        await sample.getByRole('button', { name: /^续梦/ }).click();
        await sample.locator('.game-screen').waitFor();
        await closeIntro(sample);
        await sample.locator(`[data-beat-id="${beatId}"]`).waitFor();
        await waitFor(sample, file);
        assert.equal(await sample.evaluate(file => window.__audioTest.starts.some(voice => voice.file === file && voice.loop), file), true);
        if (foley) {
          const effectFile = `sfx-${foley.effect}.mp3`;
          await sample.waitForFunction(effectFile => window.__audioTest.buffers.some(buffer => buffer.file === effectFile), effectFile);
          assert.equal(await count(sample, effectFile), 0, 'Approaching the authored cue can decode it but must not play it');
          await sample.getByRole('button', { name: '继续', exact: true }).click();
          if (releasePhoto) {
            await sample.locator('[data-beat-id="modern-o-5-7:17:0"]').waitFor();
            await sample.waitForTimeout(250);
            assert.equal(await count(sample, effectFile), 0);
            assert.equal(await sample.locator('.scene-image--current[data-art="cg-modern-photo-user"]').count(), 0);
            releasePhoto();
            await sample.locator('.scene-image--current[data-art="cg-modern-photo-user"]').waitFor();
          }
          await waitFor(sample, effectFile);
          const ramp = await sample.evaluate(({ file, effectFile, gain }) => {
            const { starts, ramps } = window.__audioTest;
            const track = starts.find(voice => voice.file === file);
            const effect = starts.find(voice => voice.file === effectFile);
            const duck = ramps.findLast(step => step.gain === track.gain && Math.abs(step.value - gain) < .0001);
            return { duck: duck?.at ?? null, start: effect.when };
          }, { file, effectFile, gain: foley.gain });
          assert.ok(ramp.duck !== null && ramp.duck <= ramp.start + .025, JSON.stringify(ramp));
          await sample.waitForTimeout(210);
          const nextPages = foley.effect === 'camera-shutter' ? 2 : 1;
          for (let pageIndex = 0; pageIndex < nextPages; pageIndex++) {
            await sample.getByRole('button', { name: '继续', exact: true }).click();
            await sample.waitForTimeout(210);
          }
          assert.equal(await count(sample, effectFile), 1, 'A continuing cue must not fire again');
          assert.equal(await count(sample, file), 1, 'The same track must keep playing through the foley');
          assert.ok(await sample.evaluate(({ file, release }) => {
            const { starts, ramps } = window.__audioTest;
            const track = starts.find(voice => voice.file === file);
            return Math.abs(ramps.findLast(step => step.gain === track.gain)?.value - release) < .0001;
          }, { file, release: foley.release }), 'The music returns to its original gain');
        }
        await sample.getByRole('button', { name: '打开菜单', exact: true }).click();
        await sample.getByRole('button', { name: '听水集', exact: true }).click();
        assert.equal(await sample.getByRole('button', { name: `试听《${title}》`, exact: true }).getAttribute('aria-pressed'), 'true');
        await sample.getByRole('button', { name: '暂停试听', exact: true }).waitFor();
      } finally {
        releasePhoto?.();
        await sample.context().close();
      }
    }
    checks.push('Night river, storm and the four return and finale cues decoded, looped, and appeared unlocked in the listening room');
    checks.push('The bowl and shutter predecoded, hit once after music ducking, and let the same score recover');

    const domestic = newProfile('shenci');
    const hikeState = enterScene(newGame(domestic), domestic, 'shenci-m-4-5');
    const hike = await open({ profile: domestic, state: { ...hikeState, beatId: 'shenci-m-4-5:2:0' } });
    try {
      await hike.getByRole('button', { name: /^续梦/ }).click();
      await hike.locator('[data-beat-id="shenci-m-4-5:2:0"]').waitFor();
      await hike.waitForFunction(() => window.__audioTest.buffers.some(buffer => buffer.file === 'sfx-bottle-rail.mp3'));
      assert.equal(await count(hike, 'sfx-bottle-rail.mp3'), 0);
      for (let number = 3; number <= 20; number++) {
        await hike.waitForTimeout(190);
        await hike.getByRole('button', { name: '继续', exact: true }).click();
        await hike.locator(`[data-beat-id="shenci-m-4-5:${number}:0"]`).waitFor();
        if (number === 3) await waitFor(hike, 'sfx-bottle-rail.mp3');
        if (number === 19) assert.equal(await count(hike, 'music-shenci-lookback.mp3'), 0);
      }
      await waitFor(hike, 'music-shenci-lookback.mp3');
      assert.equal(await count(hike, 'sfx-bottle-rail.mp3'), 1);
      assert.equal(await count(hike, 'music-shenci-lookback.mp3'), 1);
      await hike.waitForTimeout(190);
      await hike.getByRole('button', { name: '继续', exact: true }).click();
      await hike.getByRole('button', { name: '静看此景', exact: true }).waitFor();
      assert.equal(await count(hike, 'music-shenci-lookback.mp3'), 1);
    } finally { await hike.context().close(); }

    const overseas = newProfile('overseas');
    const shutterState = enterScene(newGame(overseas), overseas, 'modern-o-5-7');
    const bookmark = { ...shutterState, beatId: 'modern-o-5-7:17:0' };
    const restored = await open({ profile: overseas, state: bookmark });
    try {
      await restored.getByRole('button', { name: /^续梦/ }).click();
      await restored.getByRole('button', { name: '看合影', exact: true }).waitFor();
      await waitFor(restored, 'music-modern-afterglow.mp3');
      await restored.waitForTimeout(225);
      assert.equal(await count(restored, 'sfx-camera-shutter.mp3'), 0);
    } finally { await restored.context().close(); }
    checks.push('The domestic bottle and piano follow the staged pages and a saved shutter restores the photo quietly');

    // An isolated test device permits autoplay; production code changes no policy.
    const permittedBrowser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
    try {
      const permitted = await open(undefined, false, false, permittedBrowser);
      assert.equal(await count(permitted, 'music-river-home.mp3'), 0);
      assert.deepEqual(await permitted.evaluate(() => window.__audioTest.contexts.map(context => context.state)), []);
      await permitted.getByRole('button', { name: '点击开启声音', exact: true }).click();
      await waitFor(permitted, 'music-river-home.mp3');
      assert.equal(await count(permitted, 'music-river-home.mp3'), 1);
      assert.ok(await permitted.evaluate(() => window.__audioTest.contexts.some(context => context.state === 'running')));
      await permitted.getByRole('button', { name: '听水集', exact: true }).click();
      await permitted.getByRole('button', { name: '暂停试听', exact: true }).waitFor();
      checks.push('Even a browser that permits autoplay waits for intent before loading audio; title and room share the resulting playback');
    } finally { await permittedBrowser.close(); }
  }
  assert.deepEqual(errors, []);
  console.log(`${name} audio checks passed: ${checks.join('; ')}.`);
} catch (error) {
  const pages = contexts.flatMap(context => context.pages());
  const details = [];
  for (let i = 0; i < pages.length; i++) {
    await pages[i].screenshot({ path: screenshot(`failure-${i}.png`) }).catch(() => {});
    details.push({ body: (await pages[i].locator('body').innerText()).slice(0, 6000), state: await saved(pages[i]), dialogs: await pages[i].getByRole('dialog').allTextContents() });
  }
  await writeFile(new URL('failure.json', output), JSON.stringify({ error: String(error), errors, details }, null, 2));
  throw error;
} finally {
  await writeFile(new URL('results.json', output), JSON.stringify({ testedAt: new Date().toISOString(), browser: name, url: base, checks, errors }, null, 2));
  await Promise.all(contexts.map(context => context.close()));
  await browser.close();
}
