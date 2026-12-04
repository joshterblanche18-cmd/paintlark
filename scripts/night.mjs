// Night-mode pictures of the finished first screen, laptop and phone, into docs/shots/.  node scripts/night.mjs [url]
import { chromium } from "@playwright/test"; const url = process.argv[2] || "http://localhost:4694/"; const b = await chromium.launch();
for (const [n, v, m] of [["laptop", { width: 1440, height: 900 }, false], ["phone", { width: 390, height: 844 }, true]]) for (const c of ["aloe", "karoo"]) {
  const x = await b.newContext({ viewport: v, isMobile: m, hasTouch: m, reducedMotion: "reduce" }), p = await x.newPage(); await p.addInitScript(() => localStorage.setItem("paintlark-theme", "dark"));
  await p.goto(url + "?colour=" + c, { waitUntil: "networkidle" }); await p.waitForTimeout(1500); await p.screenshot({ path: `docs/shots/night-${n}-${c}.png` }); await x.close();
} await b.close();
