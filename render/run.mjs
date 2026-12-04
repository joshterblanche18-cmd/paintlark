// Renders jobs to render/out/. Usage: node render/run.mjs <filter> [draft]
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { JOBS } from "./jobs.mjs";
const filter = new RegExp(process.argv[2] || "."), draft = process.argv.includes("draft"), missing = process.argv.includes("missing");
mkdirSync("render/out", { recursive: true });
const srv = spawn("node", ["scripts/serve.mjs", "4698", "."], { stdio: "ignore" }); await new Promise(r => setTimeout(r, 700));
const br = await chromium.launch({ channel: "msedge", headless: true, args: ["--enable-gpu", "--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"] });
try {
  const p = await br.newPage(); p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => m.type() === "error" && console.log("C", m.text().slice(0, 600)));
  await p.goto("http://localhost:4698/render/index.html"); await p.waitForFunction("window.ready", null, { timeout: 200000 }); console.log(await p.evaluate("gpu"));
  for (const j of JOBS) {
    const out = `render/out/${j.name}${draft ? ".draft" : ""}.png`; if (!filter.test(j.name) || (missing && existsSync(out))) continue;
    const k = draft ? 0.5 : 1, job = { ...j, w: Math.round(j.w * k), h: Math.round(j.h * k), samples: draft ? 40 : j.samples };
    const r = await p.evaluate(a => a.mask ? window.mask(a) : window.shoot(a), job);
    writeFileSync(out, Buffer.from(r.url.split(",")[1], "base64")); console.log(j.name, r.s ? r.trace.toFixed(1) + "s + " + (r.s - r.trace).toFixed(1) + "s" : "");
  }
} finally { await br.close(); srv.kill(); }
