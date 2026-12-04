// Screenshots of the opening at chosen moments, plus the finished first screen, into docs/shots/.
//   node scripts/frames.mjs [url] [ms,ms,...]     (ms counted from when the roller starts)
import { chromium } from "@playwright/test"; import { mkdirSync } from "node:fs";
const url = process.argv[2] || "http://localhost:4694/", at = (process.argv[3] || "300,1300,4200").split(",").map(Number); mkdirSync("docs/shots", { recursive: true });
const b = await chromium.launch();
for (const [n, v, s, m] of [["laptop", { width: 1440, height: 900 }, 1, false], ["phone", { width: 390, height: 844 }, 2, true]]) {
  const c = await b.newContext({ viewport: v, deviceScaleFactor: s, isMobile: m, hasTouch: m }), p = await c.newPage(); p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", x => x.type() === "error" && console.log(n, x.text()));
  await p.clock.install(); await p.goto(url, { waitUntil: "networkidle" });
  for (let i = 0; i < 400 && !(await p.locator(".hero.painting").count()); i++) { await p.clock.runFor(16); await p.waitForTimeout(10); }
  let t = 0; for (const ms of at) { while (t < ms) { await p.clock.runFor(20); t += 20; } await p.waitForTimeout(150); await p.screenshot({ path: `docs/shots/${n}-${ms}.png` }); }
  await c.close();
}
await b.close();
