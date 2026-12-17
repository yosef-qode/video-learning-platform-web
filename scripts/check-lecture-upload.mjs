// Drives the dashboard upload in a real browser against the local demo store.
// Usage: BASE=http://127.0.0.1:8088 COURSE=<course id> node scripts/check-lecture-upload.mjs
import puppeteer from "puppeteer-core";
import { createHmac } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE ?? "http://127.0.0.1:8088";
const COURSE = process.env.COURSE ?? "crs_anatomy_upper_limb";
const FILE = process.env.FILE ?? "/downloads/sample-lecture.pdf";
const OUT = "/downloads/shots-files";
await mkdir(OUT, { recursive: true });

const session = (user) => {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  const sig = createHmac("sha256", "local-demo-secret-not-for-production").update(payload).digest("base64url");
  return `${payload}.${sig}`;
};

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--lang=ar"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 1000, deviceScaleFactor: 2 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const log = [];

await page.setCookie({
  name: "minhaj_session",
  value: session({ id: "usr_owner", name: "د. صاحب المنصة", email: "owner@minhaj.example", role: "owner" }),
  domain: "127.0.0.1",
  path: "/",
});

await page.goto(`${BASE}/dashboard/courses/${COURSE}`, { waitUntil: "networkidle2", timeout: 60000 });
await page.waitForSelector("#sections", { timeout: 20000 });
await page.screenshot({ path: `${OUT}/01-course-before.png`, fullPage: true });
log.push(`before: ${(await page.evaluate(() => document.body.innerText)).includes("مفيش ملف مرفوع") ? "no file on any lecture" : "some lecture already has a file"}`);

const inputs = await page.$$('input[type="file"]');
log.push(`file inputs on page: ${inputs.length}`);
if (!inputs.length) throw new Error("no upload input");
await inputs[0].uploadFile(FILE);
const uploadButton = await page.$$eval("button", (nodes) => nodes.findIndex((n) => n.textContent?.trim() === "رفع"));
const buttons = await page.$$("button");
const target = buttons[uploadButton];
await Promise.all([
  page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {}),
  target.click(),
]);
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: `${OUT}/02-course-after.png`, fullPage: true });

const body = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
log.push(`after: ${/الملف:/.test(body) ? "file panel shows a name" : "no file shown"}`);
log.push(`name+size shown: ${/sample-lecture\.pdf/.test(body)} ${/(ك\.ب|بايت|م\.ب)/.test(body)}`);

const lectureId = await page.evaluate(() => {
  const form = document.querySelector('form[action] input[name="lectureId"]');
  return form ? form.getAttribute("value") : null;
});
const objectPath = `/home/sandbox/vlp/.data/lecture-files/lectures/${COURSE}/${lectureId}.pdf`;
log.push(`object written at ${objectPath}: ${existsSync(objectPath)}`);
log.push(`pageerrors: ${errors.length ? errors.join(" | ") : "none"}`);
console.log(log.join("\n"));
await browser.close();
