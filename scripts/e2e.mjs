import puppeteer from "puppeteer-core";
const BASE = "http://127.0.0.1:3000";
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
const log = (...a) => console.log(...a);

async function login(email) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle0" });
  await page.type("#email", email);
  await page.type("#password", "minhaj-demo-2026");
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle0" }),
    page.click('form:has(#email) button[type="submit"]'),
  ]);
}

// 1. edit a site text
await login("owner@minhaj.example");
log("login owner ->", page.url());
await page.goto(`${BASE}/dashboard/texts?q=home.hero.title`, { waitUntil: "networkidle0" });
const arArea = await page.$('textarea[name="ar"]');
await arArea.click({ clickCount: 3 });
await arArea.type("منهج كليتك، من أول محاضرة لآخر امتحان");
const saveBtn = await page.$('form:has(textarea[name="ar"]) button[type="submit"]');
await saveBtn.click();
await page.waitForFunction(() => document.body.innerText.includes("تم الحفظ"), { timeout: 10000 });
log("save text -> ok");
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
const heroText = await page.$eval("h1", (el) => el.textContent);
log("public h1 ->", heroText);

// 2. reset it
await page.goto(`${BASE}/dashboard/texts?q=home.hero.title`, { waitUntil: "networkidle0" });
const resetBtn = await page.$('form:has(textarea[name="ar"]) button[name="reset"]');
if (resetBtn) {
  await resetBtn.click();
  await new Promise((r) => setTimeout(r, 1500));
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  log("after reset h1 ->", await page.$eval("h1", (el) => el.textContent));
} else {
  log("reset button missing");
}

// 3. contact form
await page.goto(`${BASE}/contact`, { waitUntil: "networkidle0" });
await page.type("#name", "اختبار آلي");
await page.type("#phone", "01000000000");
await page.type("#body", "رسالة اختبار من الفحص الآلي.");
await Promise.all([
  page.waitForNavigation({ waitUntil: "networkidle0" }),
  page.click('form:has(#body) button[type="submit"]'),
]);
const bodyText = await page.evaluate(() => document.body.innerText);
log("contact success shown ->", bodyText.includes("وصلتنا رسالتك"));

// 4. role gating for support
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => fetch("/api/none").catch(() => {}));
const cookies = await page.cookies();
await page.deleteCookie(...cookies.filter((c) => c.name === "minhaj_session"));
await login("support@minhaj.example");
await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle0" });
const navText = await page.$eval("nav", (el) => el.innerText);
log("support nav ->", JSON.stringify(navText));
await page.goto(`${BASE}/dashboard/texts`, { waitUntil: "networkidle0" });
log("support on /dashboard/texts ->", page.url());

await browser.close();
