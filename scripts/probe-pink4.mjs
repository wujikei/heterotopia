import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.VN_TEST_URL || 'http://127.0.0.1:4179';
const out = 'artifacts/pink-probe/panels';
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(1800);

const clickText = async (t) => {
  const el = page.locator(`text=${t}`).first();
  if (await el.count().catch(() => 0)) { await el.click({ timeout: 4000 }).catch(() => {}); return true; }
  return false;
};

for (const [key, label] of [['renwu', '人物志'], ['huijuan', '浮生绘卷'], ['shouce', '旅人手记']]) {
  const ok = await clickText(label);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${out}/${key}.png` });
  // open the first card if any
  const card = page.locator('.relic-card, .gallery-card, .character-card').first();
  if (await card.count().catch(() => 0)) {
    await card.click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${out}/${key}-open.png` });
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
}
await browser.close();
