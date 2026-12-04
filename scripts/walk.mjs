// Scrolls a page the way a visitor would and saves one screenshot per screenful, so the whole page
// can be READ like a customer sees it (look at every one): docs/shots/walk/<name>-<nn>.png
//   node scripts/walk.mjs <url> <name> [width=390] [height=844] [dark] [wait-ms=3500]
// Do phone (390), small phone (320), tablet (768), laptop (1440), and dark mode once each.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const [url, name, w = "390", h = "844", dark = "", wait = "3500"] = process.argv.slice(2);
if (!url || !name) { console.error("Usage: node scripts/walk.mjs <url> <name> [width] [height] [dark] [wait-ms]"); process.exit(1); }
const out = fileURLToPath(new URL("../docs/shots/walk/", import.meta.url));
mkdirSync(out, { recursive: true });
const mobile = Number(w) < 768;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, isMobile: mobile, hasTouch: mobile });
await page.goto(url, { waitUntil: "networkidle" });
if (dark === "dark") await page.evaluate(() => document.querySelector(".theme").click());
await page.waitForTimeout(Number(wait)); // let the wow moment finish
await page.evaluate(() => document.querySelectorAll(".lazy-paint").forEach(s => s.classList.remove("lazy-paint")));
const step = Number(h) - 90;
const total = await page.evaluate(() => document.documentElement.scrollHeight);
let n = 0;
for (let y = 0; y < total; y += step) {
  await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), y);
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${out}${name}-${String(++n).padStart(2, "0")}.png` });
}
await browser.close();
console.log(`${n} screens, page ${total}px tall, in docs/shots/walk/`);
