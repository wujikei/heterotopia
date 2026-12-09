import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:4179';
const out = 'artifacts/pink-probe';
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}/01-home.png` });

// report full-screen layers and their backgrounds
const layers = await page.evaluate(() => {
  const vw = innerWidth, vh = innerHeight;
  const rows = [];
  for (const el of document.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width < vw * 0.7 || r.height < vh * 0.7) continue;
    const s = getComputedStyle(el);
    rows.push({
      sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''),
      bg: s.backgroundColor, img: s.backgroundImage.slice(0, 160), op: s.opacity,
      blend: s.mixBlendMode, filter: s.filter, z: s.zIndex,
    });
  }
  return rows;
});
console.log(JSON.stringify(layers, null, 1));
await browser.close();
