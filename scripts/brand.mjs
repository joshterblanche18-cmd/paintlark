// The share picture (og-image.jpg, 1200 x 630: what WhatsApp and Facebook show for a link) and the phone
// home-screen icon. Run after npm run images and npm run build. Keep og-image.jpg under 300 KB.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, statSync } from "node:fs";
const site = new URL("../site/", import.meta.url);
const { CONFIG } = await import(new URL("js/config.js", site));
const b64 = p => readFileSync(new URL(p, site)).toString("base64"), c = CONFIG.colours[0];
const lark = readFileSync(new URL("index.html", site), "utf8").match(/class="logo"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1];

const browser = await chromium.launch();
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(`<!doctype html><style>
@font-face { font-family: G; font-weight: 900; src: url(data:font/woff2;base64,${b64("fonts/gabarito-latin-900-normal.woff2")}); }
body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; color: #fff; font-family: G; font-weight: 900; }
body > img.roll { inset: auto; left: 618px; top: 146px; width: 420px; height: 420px; filter: drop-shadow(14px 20px 14px rgb(0 0 0 / .3)); }
body > img { position: absolute; inset: 0; width: 1200px; height: 675px; object-fit: cover; }
.bare { clip-path: polygon(59% 0, 100% 0, 100% 82%, 79% 82%, 79% 34%, 59% 34%); }
.logo { position: absolute; left: 60px; top: 48px; display: flex; gap: 14px; align-items: center; font-size: 48px; letter-spacing: -.03em; }
.logo svg { height: 44px; }
h1 { position: absolute; left: 60px; top: 140px; margin: 0; font: 900 92px/.92 G; letter-spacing: -.04em; }
p { position: absolute; left: 60px; bottom: 34px; margin: 0; padding: 12px 20px; border-radius: 14px; background: #fff; color: #111; font: 900 27px/1.2 G; }
</style>
<img src="data:image/webp;base64,${b64(`img/room/wide-${c.id}.webp`)}"><img class="bare" src="data:image/webp;base64,${b64("img/room/wide-bare.webp")}">
<img class="roll" src="data:image/webp;base64,${b64(`img/roller/${c.id}.webp`)}"><img src="data:image/webp;base64,${b64("img/room/wide-front.webp")}">
<div class="logo">${lark}<span>paintlark</span></div><h1>Go on.<br>Pick a colour.</h1><p>A sample website by ${CONFIG.studio.name}</p>`);
await og.evaluate(() => document.fonts.ready);
writeFileSync(new URL("og-image.jpg", site), await og.screenshot({ type: "jpeg", quality: 84 }));

const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
await icon.setContent(`<body style="margin:0"><img src="data:image/svg+xml;base64,${b64("favicon.svg")}" width="180" height="180" style="display:block"></body>`);
writeFileSync(new URL("apple-touch-icon.png", site), await icon.screenshot({ type: "png" }));
await browser.close();
for (const f of ["og-image.jpg", "apple-touch-icon.png"]) console.log(f, Math.round(statSync(new URL(f, site)).size / 1024) + " KB");
