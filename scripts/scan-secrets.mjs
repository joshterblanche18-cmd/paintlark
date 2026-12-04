// Scan before EVERY upload (deploy, GitHub, zip for a client). Stops if anything looks like a key,
// token or password. It never prints what it found, only the file, the line and the kind, so a
// secret can't leak into a chat log. It never opens .env files: if one is in the way, it says so.
//   node scripts/scan-secrets.mjs            files git tracks, plus anything new not ignored
//   node scripts/scan-secrets.mjs <folder>   every file in that folder (e.g. .preview-dist)
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, basename } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const target = process.argv[2];
const SKIP_DIRS = new Set(["node_modules", ".git", ".wrangler", "test-results", "playwright-report"]);
const BINARY = /\.(png|jpe?g|gif|webp|avif|woff2?|ico|pdf|zip|mp4|webm)$/i;
const isEnv = f => /^\.env(\..*)?$/i.test(basename(f)) || /\.dev\.vars$/i.test(f);
const PATTERNS = [
  ["Anthropic key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI-style key", /\bsk-(?:proj-)?[A-Za-z0-9]{20,}/],
  ["Stripe live key", /\b(?:sk|rk)_live_[A-Za-z0-9]{10,}/],
  ["Stripe test key", /\bsk_test_[A-Za-z0-9]{10,}/],
  ["AWS key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/],
  ["Slack token", /\bxox[abpr]-[A-Za-z0-9-]{10,}/],
  ["Cloudflare token", /CLOUDFLARE_API_TOKEN\s*[=:]\s*["']?[A-Za-z0-9_-]{30,}/],
  ["Private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["Supabase service key", /service_role["']?\s*[:=]\s*["']?eyJ[A-Za-z0-9_-]{20,}/],
  ["Password in text", /\b(?:password|passwd|pwd)\s*[:=]\s*["'][^"'\s]{6,}["']/i]
];

function walk(dir, list = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (SKIP_DIRS.has(f)) continue;
    if (statSync(p).isDirectory()) walk(p, list); else list.push(p);
  }
  return list;
}
let files;
if (target) files = walk(join(root, target));
else {
  try {
    files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean).map(f => join(root, f));
  } catch { files = walk(root); }
}

const hits = [];
for (const f of files) {
  const rel = relative(root, f);
  if (isEnv(f)) { hits.push(`${rel}: an environment file is in the upload. Take it out (it is never opened here).`); continue; }
  if (BINARY.test(f) || !existsSync(f) || statSync(f).size > 5_000_000) continue;
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => { for (const [kind, re] of PATTERNS) if (re.test(line)) hits.push(`${rel}:${i + 1}: looks like: ${kind}`); });
}
if (hits.length) { console.error("STOP. Do not upload:\n" + hits.join("\n")); process.exit(1); }
console.log(`Scanned ${files.length} files: nothing that looks like a key or password.`);
