// Builds the private preview in .preview-dist/: a copy of site/, hidden from search engines, with
// share links pointing at the preview itself and the version and time in the
// footer. site/ stays clean: it has no preview marks in it.
//   npm run build:preview            (PREVIEW_ORIGIN=https://preview.<project>.pages.dev to override)
import { readFileSync, writeFileSync, rmSync, cpSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const { CONFIG } = await import(new URL("site/js/config.js", root));
const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));
const out = fileURLToPath(new URL(".preview-dist/", root));
const ORIGIN = process.env.PREVIEW_ORIGIN || `https://preview.${pkg.name}.pages.dev`;
const SHARE_VERSION = Number(process.env.SHARE_VERSION || 1); // bump when og-image.jpg changes, so WhatsApp fetches the new picture
const LIVE = CONFIG.business.siteUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(fileURLToPath(new URL("site/", root)), out, { recursive: true });

const stamp = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Johannesburg", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());

for (const page of readdirSync(out).filter(f => f.endsWith(".html") && f !== "404.html")) {
  let html = readFileSync(out + page, "utf8");
  html = html
    .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">')
    .replace(new RegExp(`(<meta property="og:(?:image|url)" content=")${LIVE}/`, "g"), `$1${ORIGIN}/`)
    .replace('og-image.jpg"', `og-image.jpg?v=${SHARE_VERSION}"`)
    .replace(/<link rel="canonical"[^>]*>\n?/, "");
  const end = /<\/p><\/div>\s*<\/div><\/footer>/;
  if (!end.test(html)) throw new Error(page + " has no footer to put the preview line in");
  html = html.replace(end, m => ` Version: ${stamp}.` + m);
  writeFileSync(out + page, html);
}

writeFileSync(out + "robots.txt", "User-agent: *\nDisallow: /\n");
// Hidden from search engines, and never a stale copy on a phone. There may be only one /* block: on
// Cloudflare a second one replaces the first, and the security headers would be lost.
writeFileSync(out + "_headers", readFileSync(out + "_headers", "utf8").replace("/*", "/*\n  X-Robots-Tag: noindex, nofollow") + "\n/\n  Cache-Control: no-store\n");
console.log(`Built .preview-dist/ for ${ORIGIN} (${stamp})`);
