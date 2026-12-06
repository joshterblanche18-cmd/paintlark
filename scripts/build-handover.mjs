// Builds the hand-over pack for Cam: npm run handover
//   handover/*.md                 the guides (written by hand, kept in git)
//   handover/*.pdf                the same guides as PDFs
//   handover/paintlark-website.zip   the hidden-from-Google build (the same as the preview), files at the top level for Cloudflare
//   handover/tarnfield-ads.zip       the finished ads, their words, the setup guide, the research and the Facebook cover
//   Paintlark-handover-for-Cam.zip   the whole handover/ folder in one file, for Josh to send
// The Markdown renderer and the zipper are copied from the Ferrez Guiding hand-over (Dan's), which this pack copies.
import { chromium } from "@playwright/test";
import { readFileSync, readdirSync, rmSync, existsSync, mkdirSync, cpSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = root + "handover/";
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/`(.+?)`/g, "<code>$1</code>")
  .replace(/(https?:\/\/[^\s)<]+[^\s)<.,:;])/g, '<a href="$1">$1</a>')
  .replace(/^\[ \] /, '<span class="box"></span> ');

// A small Markdown renderer for these guides: headings, paragraphs, lists (one level of nesting), tables, rules.
export function markdownToHtml(md) {
  const lines = md.replace(/\r/g, "").split("\n");
  let html = "", i = 0;
  const list = (start) => {
    const ordered = /^\d+\. /.test(lines[start]);
    let out = ordered ? "<ol>" : "<ul>";
    let j = start;
    while (j < lines.length && (ordered ? /^\d+\. /.test(lines[j]) : /^- /.test(lines[j]))) {
      let item = inline(lines[j].replace(/^(\d+\.|-) /, ""));
      j++;
      let nested = "";
      while (j < lines.length && /^ {2,}\S/.test(lines[j])) {
        const t = lines[j].trim();
        if (/^- /.test(t)) { nested += `<li>${inline(t.slice(2))}</li>`; }
        else { if (nested) { item += `<ul>${nested}</ul>`; nested = ""; } item += `<p>${inline(t)}</p>`; }
        j++;
        while (j < lines.length && lines[j] === "" && /^ {2,}\S/.test(lines[j + 1] || "")) j++;
      }
      if (nested) item += `<ul>${nested}</ul>`;
      out += `<li>${item}</li>`;
    }
    return [out + (ordered ? "</ol>" : "</ul>"), j];
  };
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^(#{1,3}) (.+)/.exec(l))) { html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; i++; continue; }
    if (/^---+$/.test(l)) { html += "<hr>"; i++; continue; }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
      const cells = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
      html += "<table><thead><tr>" + cells(rows[0]).map(c => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>" +
        rows.slice(2).map(r => "<tr>" + cells(r).map(c => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") + "</tbody></table>";
      continue;
    }
    if (/^(\d+\.|-) /.test(l)) { const [out, j] = list(i); html += out; i = j; continue; }
    let p = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||- |\d+\. |---)/.test(lines[i])) { p.push(lines[i].trim()); i++; }
    html += `<p>${inline(p.join(" "))}</p>`;
  }
  return html;
}

// Zip a folder with forward-slash paths (Windows PowerShell's Compress-Archive writes backslashes,
// which Macs and Cloudflare read as odd file names rather than folders).
function zipDir(src, dest, prefix = "") {
  const ps = `Add-Type -AssemblyName System.IO.Compression; Add-Type -AssemblyName System.IO.Compression.FileSystem;
$src = (Resolve-Path -LiteralPath '${src}').Path.TrimEnd('\\');
$zip = [System.IO.Compression.ZipFile]::Open('${dest}', 'Create');
Get-ChildItem -LiteralPath $src -Recurse -File | ForEach-Object {
  $rel = '${prefix}' + $_.FullName.Substring($src.Length + 1).Replace('\\', '/');
  [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, 'Optimal')
};
$zip.Dispose()`;
  const r = spawnSync("powershell", ["-NoProfile", "-Command", ps], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("Could not make " + dest);
}

const run = (...a) => { const r = spawnSync(process.execPath, a, { cwd: root, stdio: "inherit" }); if (r.status !== 0) throw new Error("Failed: " + a.join(" ")); };
const fresh = f => { if (existsSync(f)) rmSync(f, { recursive: true, force: true }); };

// 1. The website: the preview build (noindex, robots Disallow), scanned for secrets, zipped.
run("scripts/scan-secrets.mjs"); run("scripts/build-preview.mjs"); run("scripts/scan-secrets.mjs", ".preview-dist");
fresh(dir + "paintlark-website.zip"); zipDir(root + ".preview-dist", dir + "paintlark-website.zip");

// 2. The ads, laid out so the links in LOOK-AT-THE-ADS.html (final/...) and SETUP-GUIDE.md still work.
const stage = root + ".handover-ads/";
fresh(stage); mkdirSync(stage + "docs", { recursive: true });
for (const f of ["LOOK-AT-THE-ADS.html", "AD-TEXT.md", "SETUP-GUIDE.md"]) cpSync(root + "ads/" + f, stage + f);
cpSync(root + "ads/final", stage + "final", { recursive: true });
cpSync(root + "docs/ADS-RESEARCH.md", stage + "docs/ADS-RESEARCH.md");
run("scripts/scan-secrets.mjs", ".handover-ads");
fresh(dir + "tarnfield-ads.zip"); zipDir(stage, dir + "tarnfield-ads.zip"); fresh(stage);

// 3. PDFs of each guide, in Tarnfield's look, with the Tarnfield mark at the top.
const font = w => readFileSync(root + `ads/cover/schibsted-grotesk-latin-${w}-normal.woff2`).toString("base64");
const mark = `<svg class="logo" viewBox="40 14 176 228"><path fill="#141210" d="M56 20H200V54H146V120H110V54H56Z"/><path fill="#d9a514" d="M110 136H146V158H110Z M114 164H150V181H114Z M105 188H141V198H105Z M63 206H207V220H63Z M47 229H191V236H47Z"/></svg><span class="word">Tarnfield</span>`;
const css = `
@font-face{font-family:S;font-weight:500;src:url(data:font/woff2;base64,${font(500)})}
@font-face{font-family:S;font-weight:800;src:url(data:font/woff2;base64,${font(800)})}
body{font:500 12pt/1.5 S,Arial,sans-serif;color:#141210;margin:0}
.head{display:flex;align-items:center;gap:8px;margin:0 0 12px}.logo{height:34px}.word{font:800 20pt S;letter-spacing:-.04em}
h1{font:800 24pt/1.1 S;letter-spacing:-.02em;margin:4px 0 14px}
h2{font:800 15pt/1.2 S;margin:22px 0 8px;color:#7d5c00;page-break-after:avoid}
h3{font:800 12.5pt S;margin:16px 0 6px}
p{margin:0 0 8px} li{margin:0 0 5px} li p{margin:4px 0}
ol,ul{padding-left:22px;margin:0 0 10px}
strong{font-weight:800}
code{font:10.5pt Consolas,monospace;background:#f4f2ee;padding:1px 4px;border-radius:3px}
a{color:#7d5c00;word-break:break-all}
table{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:11pt}
th,td{border:1px solid #ded8cc;padding:6px 8px;text-align:left;vertical-align:top} th{background:#f4f2ee}
hr{border:0;border-top:1px solid #e2ded6;margin:16px 0}
.box{display:inline-block;width:12px;height:12px;border:1.5px solid #141210;border-radius:2px;vertical-align:-1px;margin-right:4px}`;
const browser = await chromium.launch(), page = await browser.newPage();
for (const f of readdirSync(dir).filter(f => f.endsWith(".md")).sort()) {
  await page.setContent(`<!doctype html><html lang="en-ZA"><head><meta charset="utf-8"><style>${css}</style></head><body><div class="head">${mark}</div>${markdownToHtml(readFileSync(dir + f, "utf8"))}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: dir + f.replace(/\.md$/, ".pdf"), format: "A4", printBackground: true, margin: { top: "16mm", bottom: "16mm", left: "16mm", right: "16mm" },
    displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: `<div style="font:9px Arial;color:#888;width:100%;text-align:center">Paintlark hand-over for Cam &middot; ${esc(f.replace(/\.md$/, ""))} &middot; page <span class="pageNumber"></span> of <span class="totalPages"></span></div>` });
  console.log("PDF:", f.replace(/\.md$/, ".pdf"));
}
await browser.close();

// 4. The whole pack in one zip.
const pack = root + "Paintlark-handover-for-Cam.zip";
fresh(pack); zipDir(root + "handover", pack, "Paintlark handover/");
console.log("Built handover/ and Paintlark-handover-for-Cam.zip");
