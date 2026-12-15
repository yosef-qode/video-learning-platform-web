import puppeteer from "puppeteer-core";
const BASE = "http://127.0.0.1:3000";
const pages = ["/", "/courses", "/courses/anatomy-upper-limb", "/plans", "/about", "/contact", "/login", "/signup"];
const widths = [320, 375, 768, 1280, 1920];
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
for (const w of widths) {
  await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
  for (const path of pages) {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
    const res = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      inner: window.innerWidth,
      offenders: [...document.querySelectorAll("body *")]
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1 || el.getBoundingClientRect().left < -1)
        .slice(0, 4)
        .map((el) => `${el.tagName}.${(el.className || "").toString().slice(0, 40)}`),
    }));
    if (res.scrollW > res.inner + 1) console.log(`OVERFLOW ${w}px ${path} scrollW=${res.scrollW}`, res.offenders);
  }
}
console.log("overflow scan done");
// 200% zoom simulation: 1280 viewport at deviceScaleFactor 1 with page zoom via CSS zoom emulation
await page.setViewport({ width: 640, height: 900 });
await page.goto(`${BASE}/courses/anatomy-upper-limb`, { waitUntil: "networkidle0" });
const zoom = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, inner: window.innerWidth }));
console.log("640px (≈200% of 1280):", JSON.stringify(zoom));
await browser.close();
