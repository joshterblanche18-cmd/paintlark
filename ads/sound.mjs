// The soundtrack is made here from scratch (no music or samples from anybody), so there is nothing to license:
// a soft four-chord pluck pattern, plus a sound for each roller stroke, tap and key press.
const SR = 48000;
export function soundtrack(len, events) {
  const n = Math.round(len * SR), L = new Float32Array(n), R = new Float32Array(n); let s = 1; const rnd = () => { s = (s * 48271) % 2147483647; return s / 1073741823.5 - 1; };
  const add = (t, d, f, pan = 0) => { const a = Math.round(t * SR), m = Math.round(d * SR), l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4); for (let i = 0; i < m && a + i < n; i++) if (a + i >= 0) { const v = f(i / SR, i); L[a + i] += v * l; R[a + i] += v * r; } };
  const pluck = (t, hz, g, pan, d = 1.1) => add(t, d, x => g * Math.exp(-x * 5.5) * Math.min(1, x * 500) * (Math.sin(6.28318 * hz * x) + 0.32 * Math.exp(-x * 9) * Math.sin(6.28318 * hz * 2 * x) + 0.12 * Math.exp(-x * 20) * Math.sin(6.28318 * hz * 4 * x)), pan);
  const beat = 60 / 104, hz = m => 440 * 2 ** ((m - 69) / 12), chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 59, 62, 67], [45, 52, 57, 61, 64]], end = events.find(e => e[0] === "end")?.[1] ?? len;
  for (let k = 0; k * beat / 2 < len - 0.4; k++) { const t = k * beat / 2, c = chords[Math.floor(k / 8) % 4], i = k % 8; if (i === 0) { pluck(t, hz(c[0]), 0.2, 0, 1.8); } if (i === 4) pluck(t, hz(c[0]), 0.12, 0, 1.2); pluck(t, hz(c[[1, 3, 2, 4, 3, 2, 4, 3][i]] + 12), t > end ? 0.045 : 0.075, i % 2 ? 0.45 : -0.45); if (i % 4 === 2) { let h = 0; add(t, 0.07, x => { const w = rnd(); h = 0.7 * h + 0.3 * w; return (w - h) * 0.035 * Math.exp(-x * 70); }, 0.15); } }
  for (const [kind, t, d, k] of events) {
    if (kind === "roll") for (let i = 0; i < k; i++) { const w = d / k; let a = 0, b = 0; add(t + i * w, w, x => { const q = x / w, env = Math.sin(Math.PI * q) ** 0.8, f = 0.05 + 0.1 * Math.sin(Math.PI * q); a += f * (rnd() - a); b += 0.35 * (a - b); return b * 1.15 * env * (0.82 + 0.18 * Math.sin(x * 190)); }, -0.6 + 1.2 * i / Math.max(1, k - 1)); }
    if (kind === "swish") { let a = 0; add(t, 0.55, x => { a += (0.04 + 0.14 * Math.sin(Math.PI * x / 0.55)) * (rnd() - a); return a * 0.4 * Math.sin(Math.PI * x / 0.55) ** 2; }); }
    if (kind === "tap") add(t, 0.12, x => 0.34 * Math.exp(-x * 48) * Math.sin(6.28318 * (620 - 1900 * x) * x));
    if (kind === "key") add(t, 0.03, x => rnd() * 0.06 * Math.exp(-x * 220), 0.1);
    if (kind === "sent") { pluck(t, 880, 0.16, 0, 0.5); pluck(t + 0.09, 1318.5, 0.16, 0, 0.7); }
    if (kind === "pop") add(t, 0.22, x => 0.42 * Math.exp(-x * 22) * Math.sin(6.28318 * (240 + 520 * Math.exp(-x * 30)) * x) + (x < 0.004 ? rnd() * 0.2 : 0));
    if (kind === "crack") for (let j = 0; j < 7; j++) add(t + j * 0.045 + (j % 3) * 0.02, 0.05, x => rnd() * 0.22 * Math.exp(-x * 140), (j % 2 ? 0.3 : -0.3));
    if (kind === "scrape") { let a = 0, b2 = 0; add(t, d, x => { const q = x / d; a += 0.5 * (rnd() - a); b2 += 0.2 * (a - b2); return (a - b2) * 0.55 * Math.sin(Math.PI * q) ** 0.5 * (0.55 + 0.45 * Math.sin(x * 2 * Math.PI * 38)); }, 0.1); }
    if (kind === "end") [62, 69, 74, 78].forEach((m, i) => pluck(t + i * 0.07, hz(m), 0.15, (i - 1.5) / 3, 2.4));
  }
  let peak = 0; for (let i = 0; i < n; i++) { const o = Math.min(1, i / 600) * Math.min(1, (n - i) / (SR * 0.5)); L[i] = Math.tanh(L[i] * 1.5 * o); R[i] = Math.tanh(R[i] * 1.5 * o); peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
  const g = 0.84 / peak, buf = Buffer.alloc(44 + n * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); } return buf;
}
