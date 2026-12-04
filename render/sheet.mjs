// Contact sheet for checking renders: node render/sheet.mjs <tile width> name name ...
import sharp from "sharp"; import { existsSync } from "node:fs";
const [w, ...names] = process.argv.slice(2), W = +w; const im = [];
for (const n of names) { const f = [`render/out/${n}.png`, `render/out/${n}.draft.png`].find(existsSync); if (!f) { console.log("missing", n); continue; } im.push(await sharp(f).flatten({ background: "#888" }).resize(W).toBuffer({ resolveWithObject: true })); }
const cols = Math.max(1, Math.floor(1900 / W)); let y = 0, x = 0, rowH = 0; const comp = [];
for (const i of im) { if (x >= cols) { x = 0; y += rowH + 8; rowH = 0; } comp.push({ input: i.data, left: x * (W + 8), top: y }); rowH = Math.max(rowH, i.info.height); x++; }
await sharp({ create: { width: cols * (W + 8), height: y + rowH, channels: 3, background: "#444" } }).composite(comp).png().toFile("render/out/sheet.png");
