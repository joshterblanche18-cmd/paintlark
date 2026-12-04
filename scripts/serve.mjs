// Local twin of Cloudflare Pages: serves site/ (or another folder) with clean URLs and the 404 page.
//   node scripts/serve.mjs <port> [folder]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.argv[2] || 4174);
const root = resolve(process.argv[3] || fileURLToPath(new URL("../site/", import.meta.url)));
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".pdf": "application/pdf" };
const HIDDEN = new Set(["/_headers", "/_redirects"]);

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path.endsWith("/")) path += "index.html";
  let file = join(root, path);
  if (!file.startsWith(root) || HIDDEN.has(path)) { res.writeHead(404).end(); return; }
  try {
    if (!(await stat(file)).isFile()) throw 0;
  } catch {
    try { file = file + ".html"; await stat(file); } catch {
      const body = await readFile(join(root, "404.html")).catch(() => "Not found");
      res.writeHead(404, { "Content-Type": TYPES[".html"] }).end(body);
      return;
    }
  }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
  res.end(await readFile(file));
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
