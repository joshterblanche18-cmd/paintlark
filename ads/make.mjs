// Makes the ad pictures and videos in ads/final/ from the sample site itself.
//   node ads/make.mjs                everything
//   node ads/make.mjs 3- feed        only ads starting 3-, only the feed size
//   node ads/make.mjs 1- story at=1,4,8   just a few frames of a video, into ads/check/
// Sizes are the ones Meta's ads guide asks for: feed 1440 x 1800, Stories and Reels 1440 x 2560, square 1440 x 1440.
import { chromium } from "@playwright/test"; import { spawn, execFileSync } from "node:child_process"; import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs"; import { extname } from "node:path"; import { soundtrack } from "./sound.mjs";
const args = process.argv.slice(2), at = args.find(a => a.startsWith("at="))?.slice(3).split(",").map(Number), [which = "", size = ""] = args.filter(a => !a.startsWith("at="));
const SIZES = { feed: [1080, 1350], story: [1080, 1920], square: [1080, 1080] }, FPS = 30, PORT = 4697;
const LIST = ["1-paints-itself", "2-quote-writes-itself", "3-fresh-coat", "4-on-their-phone", "5-local", "6-big-roller", "7-peel-off"].filter(a => a.startsWith(which));
mkdirSync("ads/final", { recursive: true }); mkdirSync("ads/check", { recursive: true });
const srv = spawn("node", ["scripts/serve.mjs", String(PORT)], { stdio: "ignore" }); await new Promise(r => setTimeout(r, 600)); const b = await chromium.launch();
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2" };
try { for (const ad of LIST) for (const [fmt, [w, h]] of Object.entries(SIZES)) {
  const video = /^[1267]-/.test(ad); if (size && size !== fmt) continue; if (video && fmt === "square" && size !== "square") continue;
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 4 / 3 }), p = await c.newPage(); p.on("pageerror", e => console.log("ERR", ad, fmt, e.message));
  await p.route("**/__ads/**", r => { const f = "ads/studio/" + new URL(r.request().url()).pathname.split("/").pop(); r.fulfill({ body: readFileSync(f), contentType: TYPES[extname(f)] }); });
  await p.clock.install(); await p.goto(`http://localhost:${PORT}/__ads/studio.html?ad=${ad}`); await p.waitForFunction("window.ready", null, { polling: 50 }).catch(async () => { for (let i = 0; i < 100 && !(await p.evaluate("window.ready")); i++) await p.waitForTimeout(50); });
  await p.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {}); const info = await p.evaluate("ad"), real = ms => new Promise(r => setTimeout(r, ms));
  const step = async ms => { await p.clock.runFor(ms); await p.evaluate(m => tick(m), ms); };
  // Videos 1 and picture 3 begin once the site's own roller has started; the others wait for the site to settle.
  if (info.start === "painting" || info.start === "mid" || info.start === "done") for (let i = 0; i < 500; i++) { const on = await p.evaluate(() => [...document.querySelectorAll("iframe")].some(f => f.contentDocument.querySelector(".hero.painting"))); if (on) break; await step(20); await real(8); }
  if (info.start === "painting") for (let i = 0; i < 15; i++) await step(20); if (info.start === "quote") { await step(400); await real(400); }
  for (let t = 0; t < info.run; t += 20) await step(20); await real(500);
  const name = `${ad}-${fmt === "feed" ? "feed-4x5" : fmt === "story" ? "story-reel-9x16" : "square-1x1"}`;
  if (info.still) { await p.evaluate(() => seek(0)); await real(600); await p.screenshot({ path: `ads/final/${name}.jpg`, type: "jpeg", quality: 93 }); console.log(name); await c.close(); continue; }
  const dir = `ads/check/frames-${name}`; if (!at) { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); } const N = Math.round(info.length * FPS); let wait = 0;
  for (let i = 0; i < N; i++) {
    const t = i / FPS, acts = await p.evaluate(t => seek(t), t);
    for (const a of acts) { await p.evaluate(s => click(s), a.click); await real(700); wait = 4; } if (wait-- > 0) await real(120);
    if (!at) await p.screenshot({ path: `${dir}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 95 }); else if (at.some(x => Math.abs(x - t) < 0.5 / FPS)) { await real(150); await p.screenshot({ path: `ads/check/${name}-${t.toFixed(1)}.jpg`, type: "jpeg", quality: 80 }); }
    await step(1000 / FPS);
  }
  if (!at) {
    writeFileSync(`ads/check/${name}.wav`, soundtrack(info.length, info.sounds));
    // The narrator: one clip per line, placed at its time in ads/narration.json. The music ducks under the voice.
    // Clips come from ads/voice/ (the licensed ones). VOICE_DIR=ads/voice-samples/lines/trim uses Josh's listening samples, for rough cuts only.
    const lines = JSON.parse(readFileSync("ads/narration.json", "utf8"))[ad], vdir = process.env.VOICE_DIR || "ads/voice";
    const voiced = lines && lines.every(([, id]) => existsSync(`${vdir}/${id}.wav`)), audio = voiced ? [...lines.flatMap(([, id]) => ["-i", `${vdir}/${id}.wav`])] : [];
    const mix = voiced ? ["-filter_complex", lines.map(([at], i) => `[${i + 2}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round(at * 1000)}:all=1[v${i}]`).join(";") + `;${lines.map((_, i) => `[v${i}]`).join("")}amix=inputs=${lines.length}:normalize=0,apad,asplit[vo][sc];[1:a]volume=0.8[mu];[mu][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[du];[du][vo]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[a]`, "-map", "0:v", "-map", "[a]"] : [];
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${dir}/%04d.jpg`, "-i", `ads/check/${name}.wav`, ...audio, ...mix, "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-r", String(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-t", String(info.length), // not -shortest: with the voice mix it cut a few frames off the end
      "-use_editlist", "0", "-movflags", "+faststart", `ads/final/${name}.mp4`]);
    rmSync(dir, { recursive: true, force: true }); console.log(name, info.length + "s");
  }
  await c.close();
} } finally { await b.close(); srv.kill(); }
