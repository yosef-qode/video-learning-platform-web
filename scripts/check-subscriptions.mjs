import puppeteer from "puppeteer-core";
import { createHmac } from "node:crypto";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE ?? "http://127.0.0.1:8088";
const OUT = "/downloads/shots-subs";
await mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--lang=ar"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("dialog", (d) => d.accept());
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const log = [];

async function shot(name, selector) {
  if (selector) {
    const el = await page.$(selector);
    if (el) {
      await el.screenshot({ path: `${OUT}/${name}.png` });
      log.push(`shot ${name} (element ${selector})`);
      return;
    }
  }
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  log.push(`shot ${name} (page)`);
}

// The local demo session is a signed cookie (same format lib/auth.ts reads), so the
// dashboard can be driven as a given role without the login form.
function sessionCookie(user) {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  const signature = createHmac("sha256", "local-demo-secret-not-for-production").update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

async function signInAs(user) {
  await page.setCookie({ name: "minhaj_session", value: sessionCookie(user), domain: "127.0.0.1", path: "/" });
  log.push(`session as ${user.email} (${user.role})`);
}

async function rowFor(email) {
  const rows = await page.$$("ul > li");
  for (const row of rows) {
    const text = await row.evaluate((el) => el.textContent ?? "");
    if (text.includes(email)) return row;
  }
  return null;
}

async function rowText(row) {
  return row.evaluate((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim());
}

async function setValue(handle, value) {
  await handle.evaluate((el, v) => {
    const proto = el instanceof window.HTMLSelectElement ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}

// 1. Owner opens the students page.
await signInAs({ id: "usr_owner", name: "د. صاحب المنصة", email: "owner@minhaj.example", role: "owner" });
await page.goto(`${BASE}/dashboard/students`, { waitUntil: "networkidle2", timeout: 60000 });
await page.waitForSelector("ul > li", { timeout: 20000 });
await wait(500);
await shot("01-students");
log.push(`students page rows: ${(await page.$$("ul > li")).length}`);

// 2. Activate a year plan for a student who has none.
const TARGET = "mostafa.gaber@example.com";
let row = await rowFor(TARGET);
if (!row) throw new Error("target row missing");
log.push(`before: ${await rowText(row)}`);
await (await row.$("summary")).click();
await wait(300);
await shot("02-editor-open");

const planSelect = await row.$('select[name="plan"]');
await planSelect.select("year");
const dateInput = await row.$('input[name="expires_on"]');
await setValue(dateInput, "2027-06-30");
await (await row.$('button[value="activate"]')).click();
await wait(2500);
await page.reload({ waitUntil: "networkidle2" });
await wait(500);
row = await rowFor(TARGET);
log.push(`after activate: ${await rowText(row)}`);
await shot("03-activated");

// 3. Extend by 30 days.
await (await row.$("summary")).click();
await wait(300);
const days = await row.$('select[name="days"]');
await days.select("30");
await (await row.$('button[value="extend"]')).click();
await wait(2500);
await page.reload({ waitUntil: "networkidle2" });
await wait(500);
row = await rowFor(TARGET);
log.push(`after extend: ${await rowText(row)}`);
await shot("04-extended");

// 4. Cancel it.
await (await row.$("summary")).click();
await wait(300);
await (await row.$('button[value="cancel"]')).click();
await wait(2500);
await page.reload({ waitUntil: "networkidle2" });
await wait(500);
row = await rowFor(TARGET);
log.push(`after cancel: ${await rowText(row)}`);
await shot("05-cancelled");

// 5. The subscriptions page shows the same rows and can change a plan too.
await page.goto(`${BASE}/dashboard/subscriptions`, { waitUntil: "networkidle2", timeout: 60000 });
await page.waitForSelector("ul > li", { timeout: 20000 });
await wait(400);
await shot("06-subscriptions");
const subRow = await rowFor("omar.sherif@example.com");
log.push(`subscriptions row: ${subRow ? await rowText(subRow) : "missing"}`);
if (subRow) {
  await (await subRow.$("summary")).click();
  await wait(300);
  const plan = await subRow.$('select[name="plan"]');
  await plan.select("year");
  await (await subRow.$('button[value="activate"]')).click();
  await wait(2500);
  await page.reload({ waitUntil: "networkidle2" });
  await wait(400);
  const again = await rowFor("omar.sherif@example.com");
  log.push(`after plan switch on subscriptions page: ${await rowText(again)}`);
  await shot("07-subscriptions-changed");
}

// 5b. A subject plan asks which subject, and the row shows it.
await page.goto(`${BASE}/dashboard/students`, { waitUntil: "networkidle2", timeout: 60000 });
await page.waitForSelector("ul > li", { timeout: 20000 });
await wait(400);
row = await rowFor(TARGET);
await (await row.$("summary")).click();
await wait(300);
const planSel = await row.$('select[name="plan"]');
await planSel.select("subject");
await wait(300);
const subjectSel = await row.$('select[name="subject"]');
log.push(`subject picker shown for the subject plan: ${Boolean(subjectSel)}`);
if (subjectSel) {
  await subjectSel.select("sub_histology");
  await (await row.$('button[value="activate"]')).click();
  await wait(2500);
  await page.reload({ waitUntil: "networkidle2" });
  await wait(400);
  row = await rowFor(TARGET);
  log.push(`after subject plan: ${await rowText(row)}`);
  await shot("09-subject-plan");
}

// 6. A student account cannot reach the page at all.
await signInAs({ id: "usr_student", name: "طالب تجريبي", email: "student@minhaj.example", role: "student" });
await page.goto(`${BASE}/dashboard/students`, { waitUntil: "networkidle2", timeout: 60000 });
await wait(600);
log.push(`student asked for /dashboard/students -> ${page.url()}`);
await shot("08-student-blocked");


console.log(log.join("\n"));
console.log(`pageerrors: ${errors.length ? errors.join(" | ") : "none"}`);
await browser.close();
