import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:4179';
const out = 'artifacts/pink-probe';
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);

async function clickText(text) {
  const el = page.locator(`text=${text}`).first();
  if (await el.count()) { await el.click({ timeout: 5000 }).catch(() => {}); return true; }
  return false;
}

await clickText('启程');
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/02-after-start.png` });
await clickText('新版');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}/03-op0-1.png` });

for (let i = 0; i < 6; i++) {
  await page.mouse.click(800, 500);
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${out}/04-frame-${i}.png` });
}
await browser.close();
