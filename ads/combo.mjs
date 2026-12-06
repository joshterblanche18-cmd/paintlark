// The 30-second video (Josh, 6 December 2026): Paintlark and Tarnfield explained in one go, made by joining parts of
// videos 1, 2 and 6 and putting one voice over all of it. Run after `npm run ads` (it needs ads/final and ads/check/*.wav):
//   node ads/combo.mjs
// The voice lines and their times are "8-the-whole-story" in ads/narration.json (times are from the start of this video).
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

const NAME = "8-the-whole-story";
// [source video, from, to] in seconds. Each part stops before that video's own end card; video 6 runs to its end,
// so this video finishes on the offer card (price, end date, WhatsApp) with "These businesses are made up" under it.
const PARTS = [["1-paints-itself", 0, 8.1], ["2-quote-writes-itself", 0, 9.9], ["6-big-roller", 0, 14.2]];
const lines = JSON.parse(readFileSync("ads/narration.json", "utf8"))[NAME];
const F = 0.04; // a tiny fade in and out of each part's sound, so the joins don't click

for (const size of ["feed-4x5", "story-reel-9x16"]) {
  const inputs = [], filters = [];
  PARTS.forEach(([ad, a, b], i) => {
    const v = `ads/final/${ad}-${size}.mp4`, s = `ads/check/${ad}-${size}.wav`;
    if (!existsSync(v) || !existsSync(s)) throw new Error(`Missing ${v} or ${s}: run npm run ads first`);
    inputs.push("-i", v, "-i", s);
    filters.push(`[${2 * i}:v]trim=${a}:${b},setpts=PTS-STARTPTS,fps=30[v${i}]`,
      `[${2 * i + 1}:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=${F},afade=t=out:st=${b - a - F}:d=${F}[m${i}]`);
  });
  const n = PARTS.length, total = PARTS.reduce((t, [, a, b]) => t + b - a, 0);
  filters.push(`${PARTS.map((_, i) => `[v${i}][m${i}]`).join("")}concat=n=${n}:v=1:a=1[v][mu0]`);
  lines.forEach(([at, id], i) => { inputs.push("-i", `ads/voice/${id}.wav`); filters.push(`[${2 * n + i}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round(at * 1000)}:all=1[l${i}]`); });
  // The same mix as make.mjs: the voice on top, the music ducking under it, a limiter at the end.
  filters.push(`${lines.map((_, i) => `[l${i}]`).join("")}amix=inputs=${lines.length}:normalize=0,apad,asplit[vo][sc]`,
    `[mu0]volume=0.8[mu]`, `[mu][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[du]`,
    `[du][vo]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89,atrim=0:${total}[a]`);
  const out = `ads/final/${NAME}-${size}.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", filters.join(";"), "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out], { stdio: "inherit" });
  console.log(`${out} ${total.toFixed(1)}s`);
}
