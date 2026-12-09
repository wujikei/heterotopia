import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:4179';
const out = 'artifacts/pink-probe/tour';
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(1800);

const clickText = async (t) => {
  const el = page.locator(`text=${t}`).first();
  if (await el.count().catch(() => 0)) { await el.click({ timeout: 4000 }).catch(() => {}); return true; }
  return false;
};

await clickText('启程');
await page.waitForTimeout(900);
await clickText('新版');
await page.waitForTimeout(1200);

let n = 0;
for (let i = 0; i < 70; i++) {
  // dismiss tutorial tip if present
  await clickText('知道了').catch(() => {});
  await page.mouse.click(640, 420);
  await page.waitForTimeout(650);
  if (i % 2 === 0) {
    await page.screenshot({ path: `${out}/f${String(n).padStart(2, '0')}.png` });
    n++;
  }
  // if a choice appears, click the first option button
  const opt = page.locator('[role="button"], button').filter({ hasText: /版|继续|查看|离开|说/ });
  if (await page.locator('.choice, .choices, [data-choice]').count().catch(() => 0)) {
    await page.screenshot({ path: `${out}/choice-${n}.png` });
  }
}
console.log('frames', n);
await browser.close();
