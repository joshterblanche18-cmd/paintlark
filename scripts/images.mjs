// Turns the renders in render/out/ into the site's pictures (WebP), and cuts out the furniture so the
// roller can pass behind it. Run after node render/run.mjs:   npm run images
import sharp from "sharp";
import { readdirSync, mkdirSync, existsSync, rmSync, statSync } from "node:fs";
const out = "site/img"; rmSync(out, { recursive: true, force: true }); mkdirSync("render/clean", { recursive: true }); mkdirSync(out + "/room", { recursive: true }); mkdirSync(out + "/scene", { recursive: true }); mkdirSync(out + "/roller", { recursive: true });
// Takes out stray dots along furniture edges: a pixel brighter or darker than all but one of its eight
// neighbours is pulled back into line. Thin lines survive, because a line always has two neighbours.
async function cleaned(f) {
  const src = "render/out/" + f, dst = "render/clean/" + f; if (existsSync(dst) && statSync(dst).mtimeMs > statSync(src).mtimeMs) return dst;
  const { data: a, info: { width: w, height: h, channels: c } } = await sharp(src).raw().toBuffer({ resolveWithObject: true }); let b = a;
  for (let pass = 0; pass < 2; pass++) { const o = Buffer.from(b); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (let k = 0; k < 3; k++) {
    const i = (y * w + x) * c + k, v = b[i]; let l1 = 255, l2 = 255, h1 = 0, h2 = 0;
    for (const d of [-w * c - c, -w * c, -w * c + c, -c, c, w * c - c, w * c, w * c + c]) { const n = b[i + d]; if (n < l1) { l2 = l1; l1 = n; } else if (n < l2) l2 = n; if (n > h1) { h2 = h1; h1 = n; } else if (n > h2) h2 = n; }
    o[i] = v < l2 ? l2 : v > h2 ? h2 : v; } b = o; }
  await sharp(b, { raw: { width: w, height: h, channels: c } }).png().toFile(dst); return dst;
}
// The bare daytime wall is balanced to a clean white (it picks up cream from the floor in the render).
const whiten = async src => { const m = await sharp(src).metadata(), s = await sharp(await sharp(src).extract({ left: m.width * 0.1 | 0, top: m.height * 0.12 | 0, width: m.width * 0.3 | 0, height: m.height * 0.2 | 0 }).removeAlpha().toBuffer()).stats(); const k = [250, 249, 247].map((t, i) => Math.min(1.26, t / s.channels[i].mean)); return sharp(src).removeAlpha().linear(k, [0, 0, 0]); };
let total = 0; const save = async (img, f, q = 80) => { await img.webp({ quality: q, effort: 6, smartSubsample: true, alphaQuality: 90 }).toFile(`${out}/${f}.webp`); total += statSync(`${out}/${f}.webp`).size; };
for (const f of readdirSync("render/out").filter(f => f.endsWith(".png") && !f.includes(".draft"))) {
  const n = f.slice(0, -4); let m; if (n.endsWith("-mask") || ["sheet", "debug", "tins"].includes(n)) continue;
  const src = await cleaned(f);
  if ((m = n.match(/^room-(wide|tall)-(.+)$/))) { const im = m[2] === "bare" ? await whiten(src) : sharp(src); await save(im.clone(), `room/${m[1]}-${m[2]}`, 82); if (m[1] === "wide") await save(im.clone().resize(1200), `room/${m[1]}-${m[2]}-1200`, 80); }
  else if (n.startsWith("roller-")) await save(sharp(src).resize(480), "roller/" + n.slice(7), 86);
  else await save(sharp(src).resize(800), "scene/" + n, 80);
}
for (const s of ["wide", "tall"]) for (const t of ["", "-night"]) {
  if (!existsSync(`render/out/room-${s}-aloe${t}.png`)) continue; const src = await cleaned(`room-${s}-aloe${t}.png`); const { width, height } = await sharp(src).metadata();
  const m = await sharp(`render/out/room-${s}-mask.png`).resize(width, height).removeAlpha().extractChannel(0).raw().toBuffer(), { data } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < m.length; i++) data[i * 4 + 3] = m[i];
  await save(sharp(data, { raw: { width, height, channels: 4 } }), `room/${s}-front${t}`, 80);
}
console.log("site/img", (total / 1048576).toFixed(1), "MB");
