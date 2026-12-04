// Puts pictures side by side into ads/check/sheet.jpg, to check them at a glance: node ads/sheet.mjs 600 a.jpg b.jpg
import sharp from "sharp"; const [h, ...f] = process.argv.slice(2), H = +h;
const b = await Promise.all(f.map(x => sharp(x).resize({ height: H }).toBuffer({ resolveWithObject: true }))); let x = 0;
const c = b.map(({ data, info }) => { const o = { input: data, left: x, top: 0 }; x += info.width + 10; return o; });
await sharp({ create: { width: x, height: H, channels: 3, background: "#777" } }).composite(c).jpeg({ quality: 86 }).toFile("ads/check/sheet.jpg");
