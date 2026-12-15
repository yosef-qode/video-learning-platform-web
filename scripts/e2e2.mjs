import puppeteer from "puppeteer-core";
const BASE = "http://127.0.0.1:3000";
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
const log = (...a) => console.log(...a);

await page.goto(`${BASE}/contact?plan=year`, { waitUntil: "networkidle0" });
log("context banner ->", (await page.evaluate(() => document.body.innerText)).includes("خطة السنة"));
await page.type("#name", "اختبار آلي");
await page.type("#phone", "01000000000");
await page.type("#body", "رسالة اختبار من الفحص الآلي.");
await page.click('form:has(#body) button[type="submit"]');
await page.waitForFunction(() => document.body.innerText.includes("وصلتنا رسالتك"), { timeout: 10000 });
log("contact success panel -> ok");

async function login(email) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle0" });
  await page.type("#email", email);
  await page.type("#password", "minhaj-demo-2026");
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click('form:has(#email) button[type="submit"]')]);
}

await login("support@minhaj.example");
await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle0" });
log("support nav ->", JSON.stringify(await page.$eval("nav", (el) => el.innerText.replace(/\n/g, " | "))));
log("support messages count ->", (await page.evaluate(() => document.body.innerText)).includes("4 رسالة"));
await page.goto(`${BASE}/dashboard/texts`, { waitUntil: "networkidle0" });
log("support /dashboard/texts ends at ->", page.url());

await page.goto(`${BASE}/dashboard/messages`, { waitUntil: "networkidle0" });
log("new message visible ->", (await page.evaluate(() => document.body.innerText)).includes("اختبار آلي"));

await page.deleteCookie(...(await page.cookies()).filter((c) => c.name === "minhaj_session"));
await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle0" });
log("signed out /dashboard ->", page.url());
await browser.close();
