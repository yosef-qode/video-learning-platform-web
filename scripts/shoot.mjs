import puppeteer from "puppeteer-core";
import { mkdir } from "node:fs/promises";

const BASE = "http://127.0.0.1:3000";
const OUT = "/downloads/shots";
const errors = [];

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none", "--lang=ar"],
});

async function shot(page, path, name, { full = true } = {}) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0", timeout: 45000 });
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  const title = await page.title();
  console.log(`shot ${name} <- ${path} | ${title}`);
}

await mkdir(OUT, { recursive: true });

const desktop = await browser.newPage();
await desktop.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
desktop.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
desktop.on("console", (m) => {
  if (m.type() === "error") errors.push(`console: ${m.text()}`);
});

await shot(desktop, "/", "01-home");
await shot(desktop, "/courses", "02-courses");
await shot(desktop, "/courses/anatomy-upper-limb", "03-course");
await shot(desktop, "/plans", "04-plans");
await shot(desktop, "/contact?plan=year", "05-contact");
await shot(desktop, "/login", "06-login");

// English
await desktop.setCookie({ name: "minhaj_lang", value: "en", url: BASE });
await shot(desktop, "/", "07-home-en");
await desktop.setCookie({ name: "minhaj_lang", value: "ar", url: BASE });

// Sign in as owner and shoot the dashboard
await desktop.goto(`${BASE}/login`, { waitUntil: "networkidle0" });
await desktop.type("#email", "owner@minhaj.example");
await desktop.type("#password", "minhaj-demo-2026");
await Promise.all([desktop.waitForNavigation({ waitUntil: "networkidle0", timeout: 30000 }), desktop.click('form:has(#email) button[type="submit"]')]);
console.log("after login url:", desktop.url());
await shot(desktop, "/dashboard", "08-dashboard");
await shot(desktop, "/dashboard/texts", "09-dashboard-texts");
await shot(desktop, "/dashboard/team", "10-dashboard-team");

// Mobile
const mobile = await browser.newPage();
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await shot(mobile, "/", "11-home-mobile");
await shot(mobile, "/courses/anatomy-upper-limb", "12-course-mobile");

// Narrow desktop check at 768
const tablet = await browser.newPage();
await tablet.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1 });
await shot(tablet, "/courses", "13-courses-768");

console.log("errors:", errors.length ? JSON.stringify(errors, null, 2) : "none");
await browser.close();
