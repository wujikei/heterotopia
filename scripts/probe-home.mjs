import { chromium } from "playwright";
const b = await chromium.launch({ headless: true });
for (const campaign of ["overseas", "shenci"]) for (const language of ["zh", "en"]) {
  const c = await b.newContext();
  await c.addInitScript(([campaign, language]) => {
    localStorage.setItem("heterotopia.v1.campaign", JSON.stringify(campaign));
    localStorage.setItem("heterotopia.v1.settings", JSON.stringify({ language, muted: true }));
    localStorage.setItem("heterotopia.v1.readingHint", "true");
  }, [campaign, language]);
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:5173").catch(() => {});
  await p.waitForTimeout(1500);
  const names = await p.locator("button").evaluateAll(list => list.map(b => (b.innerText || "").trim().slice(0, 24)).filter(Boolean));
  console.log(campaign, language, JSON.stringify(names.slice(0, 8)));
  await c.close();
}
await b.close();
