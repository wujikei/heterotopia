import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const browser = await chromium.launch({ executablePath: process.env.VN_CHROMIUM_EXE || undefined });
try {
  const context = await browser.newContext({ offline:true, viewport:{width:1366,height:768},reducedMotion:'no-preference' });
  await context.addInitScript(() => {
    localStorage.setItem('heterotopia.v1.campaign', '"original"');
    localStorage.setItem('heterotopia.v1.autosave', '{"legacyMarker":true}');
    localStorage.setItem('heterotopia.v1.settings', JSON.stringify({language:'en',reducedMotion:false,textSpeed:0,muted:true}));
    window.inks = [];
    document.addEventListener('animationstart',e=>{ if(e.animationName==='ink-reveal'&&e.target.matches('.scene-image--current')) window.inks.push(e.target.dataset.art); });
  });
  const page = await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve(process.argv[2] ?? '异托邦.html')).href);
  const nav=page.locator('.campaign-selector');
  await nav.getByRole('button',{name:'Lin Yue · Overseas Story'}).click();
  await page.waitForFunction(()=>window.inks.includes('modern-sunset'));
  assert.equal(await nav.locator('button').count(),2);
  await nav.getByRole('button',{name:'Shen Ci · Expanded Story'}).click();
  await page.waitForFunction(()=>window.inks.at(-1)==='hero');
  await nav.getByRole('button',{name:'Lin Yue · Overseas Story'}).click();
  await page.locator('.start-button').click();
  const opening=page.getByRole('dialog');
  assert.equal(await opening.locator('.overseas-opening__portraits').evaluate(el=>getComputedStyle(el).display),'grid');
  await opening.locator('.gold-button').click();
  await opening.locator('.gold-button').click();
  const lesson=page.getByTestId('dialogue-text');await lesson.waitFor();
  assert.equal(await lesson.getAttribute('data-beat-id'),'modern-o-0-1:2:0');
  assert.match(await lesson.getAttribute('aria-label'),/^You leave the library/);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('heterotopia.v1.autosave'))),{legacyMarker:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: two entries; original ink reveal in both directions; 3-card layout; English story; unchanged V6 save; offline.');
} finally { await browser.close(); }
