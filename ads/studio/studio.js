// One page draws every ad. The sample site runs for real inside the phone or laptop on screen.
// window.seek(t) draws the moment t (seconds). ads/make.mjs steps through it and takes the pictures.
const Q = new URLSearchParams(location.search), AD = Q.get("ad"), W = innerWidth, H = innerHeight, F = H / W > 1.6 ? "story" : H / W > 1.1 ? "feed" : "square";
const el = (html, p) => { const t = document.createElement("template"); t.innerHTML = html.trim(); const n = t.content.firstChild; p.append(n); return n; };
const root = document.querySelector("#ad"), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => 1 - (1 - clamp(t)) ** 3, io = t => (t = clamp(t), t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const C = { aloe: "#cf3d17", algoa: "#1f52b5", fynbos: "#23694a", protea: "#b92f5c", karoo: "#a4600f", kingfisher: "#0a6a7d" };
const MARK = (a, b) => `<svg viewBox="40 14 176 228"><path fill="${a}" d="M56 20H200V54H146V120H110V54H56Z"/><path fill="${b}" d="M110 136H146V158H110Z M114 164H150V181H114Z M105 188H141V198H105Z M63 206H207V220H63Z M47 229H191V236H47Z"/></svg>`;
// Meta's safe zone for full-screen placements: 14% top, 35% bottom, 6% each side kept clear of words.
const safe = { story: { x: 70, top: 338, bottom: 1920 * 0.65 }, feed: { x: 64, top: 62, bottom: 1290 }, square: { x: 56, top: 52, bottom: 1030 } }[F];
for (const [k, v] of Object.entries({ x: safe.x + "px", top: safe.top + "px", fs: { story: 98, feed: 104, square: 92 }[F] + "px", efs: { story: 104, feed: 108, square: 98 }[F] + "px", endtop: { story: 360, feed: 300, square: 190 }[F] + "px" })) root.style.setProperty("--" + k, v);

const under = el('<div class="fill" id="under"></div>', root), coat = el('<div class="fill" id="coat"></div>', root), roller = el('<img id="roller" src="/img/roller/aloe.webp">', root);
const both = html => [under, coat].map(l => el(html, l));
function setColour(c) { root.style.setProperty("--c", C[c]); roller.src = `/img/roller/${c}.webp`; }

// The whole ad is painted the same way as the wall: a roller, strip by strip.
const noise = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
function roll(p, n = 3) {
  if (p >= 1) { coat.style.clipPath = "none"; roller.style.visibility = "hidden"; return; }
  const w = W / n, at = p * n, parts = []; let head;
  for (let i = 0; i < n; i++) {
    const t = clamp(at - i); if (t <= 0) break; const up = i % 2 === 0, e = io(t), l = i * w - 6, r = (i + 1) * w + 6, y = up ? (H + 90) * (1 - e) - 60 : (H + 120) * e - 60;
    const a = t === 1 ? -9 : up ? y : -9, b = t === 1 ? H + 9 : up ? H + 9 : y, pt = []; for (let k = 0; k <= 50; k++) pt.push(`${(l - noise(i, k >> 2) * 9).toFixed(1)} ${(a + (b - a) * k / 50).toFixed(1)}`); for (let k = 50; k >= 0; k--) pt.push(`${(r + noise(i + 9, k >> 2) * 10 + noise(i + 5, k) * 4).toFixed(1)} ${(a + (b - a) * k / 50).toFixed(1)}`);
    parts.push("M" + pt.join("L") + "Z"); head = { x: (l + r) / 2, y };
  }
  coat.style.clipPath = parts.length ? `path("${parts.join("")}")` : "inset(0 100% 0 0)"; roller.style.visibility = head ? "visible" : "hidden";
  if (head) { const s = w * 1.06 / 0.6; roller.style.width = s + "px"; roller.style.transform = `translate(${head.x - s / 2}px, ${head.y - s * 0.18}px) rotate(${Math.sin(p * n * Math.PI) * 2}deg)`; }
}

const frames = [];
function screen(box, vw, vh, width, url) { const f = el(`<iframe width="${vw}" height="${vh}" style="width:${vw}px;height:${vh}px;transform:scale(${width / vw})" src="${url}"></iframe>`, box); frames.push(f); return f; }
function phone(x, y, w, vh, url, rot = 0) { const s = (w - 30) / 390, p = el(`<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;height:${vh * s + 30}px;transform:rotate(${rot}deg)"><div></div></div>`, root); p.f = screen(p.firstChild, 390, vh, w - 30, url); p.s = s; p.x = x + 15; p.y = y + 15; return p; }
function laptop(x, y, w, url, vw = 1280, vh = 800) { const iw = w - 36, l = el(`<div class="laptop" style="left:${x}px;top:${y}px;width:${w}px"><div class="lid"><div style="height:${vh * iw / vw}px"></div></div><div class="base"></div></div>`, root); l.f = screen(l.querySelector(".lid > div"), vw, vh, iw, url); return l; }
const inside = (p, sel) => { const r = p.f.contentDocument.querySelector(sel).getBoundingClientRect(); return [p.x + (r.x + r.width / 2) * p.s, p.y + (r.y + r.height / 2) * p.s]; };
const top = (p, sel, off = 0) => { const d = p.f.contentDocument; return d.querySelector(sel).getBoundingClientRect().top + p.f.contentWindow.scrollY - off; };
const go = (p, y) => p.f.contentWindow.scrollTo({ top: y, behavior: "instant" });
const tapEl = () => el('<div id="tap"></div>', root);
function tapAt(t, at, p, sel, from) { // the finger slides in, presses and leaves
  const tap = document.querySelector("#tap"), [x, y] = inside(p, sel), k = io((t - at + 0.5) / 0.42), sx = from?.[0] ?? x + 120, sy = from?.[1] ?? y + 230, press = t > at - 0.06 && t < at + 0.14 ? 0.72 : 1;
  tap.style.left = sx + (x - sx) * k + "px"; tap.style.top = sy + (y - sy) * k + "px"; tap.style.transform = `scale(${press})`; tap.style.opacity = clamp((t - at + 0.5) / 0.15) * clamp((at + 0.42 - t) / 0.2);
}
const once = new Set(), did = k => once.has(k) || !once.add(k);
function ending(line, sub) { return el(`<div class="fill" id="end"><div class="in">${MARK("#f5f5f7", "#f2c230")}<h2>${line}</h2><p>${sub}</p></div></div>`, root); }
const show = (e, t, a, b = 99) => { const i = ease((t - a) / 0.35), o = clamp((b - t) / 0.18); e.style.opacity = Math.min(i, o); e.style.transform = `translateY(${(1 - i) * 46}px)`; };
const MADE = "Sample design by Tarnfield. Paintlark is a made-up business.";
const TWO = "Sample design by Tarnfield.<br>Paintlark is a made-up business.";
const kicker = () => F === "story" && both(`<p class="note" style="top:276px">${MARK("currentColor", "currentColor")}${MADE}</p>`);
const brand = (x, y, c = "#fff", m = "#fff") => el(`<div class="brand" style="left:${x}px;top:${y}px;color:${c}">${MARK(c, m)}<span>Tarnfield</span></div>`, root);

const ADS = {
  // 1. VIDEO: the website paints itself, and so does the whole ad
  "1-paints-itself": () => {
    const L = { story: [(W - 450) / 2, 548, 450, 670], feed: [(W - 520) / 2, 312, 520, 700], square: [W - 530, 60, 470, 800] }[F];
    const says = ["This website paints itself.", "Tap a colour. It all changes.", "What could yours do?"].map(s => both(`<div class="say">${s}</div>`));
    const ph = phone(L[0], L[1], L[2], L[3], "/"); tapEl(); const end = ending("Websites for local businesses.", "By Tarnfield, a two-person studio.<br><b>tarnfieldstudio.com</b>");
    kicker() || both(`<p class="note" style="bottom:42px;text-align:center">${MADE}</p>`);
    const T = { tap1: 3.5, tap2: 5.5, scroll: 7.3, end: 10.8 }, D = 1.3;
    return { length: 13.6, start: "painting", seek(t, act) {
      for (const [i, a, b] of [[0, -1, 2.95], [1, 3.0, 7.25], [2, 7.3, 99]]) says[i].forEach(e => show(e, t, a, b));
      if (t < T.tap1) { if (!did("c0")) setColour("aloe"); roll(clamp((t + 0.3) / 2.1)); }
      for (const [k, at, c, prev] of [["a", T.tap1, "algoa", "aloe"], ["b", T.tap2, "protea", "algoa"]]) if (t >= at && !did(k)) { act.push({ click: `[data-colour="${c}"]` }); under.style.background = C[prev]; under.style.color = "#fff"; setColour(c); }
      if (t >= T.tap1) roll(clamp((t - T.tap1 - 0.07) / D)); if (t >= T.tap2) roll(clamp((t - T.tap2 - 0.07) / D));
      if (t > 2.8 && t < T.tap2 - 1) tapAt(t, T.tap1, ph, '[data-colour="algoa"]'); else if (t < T.scroll) tapAt(t, T.tap2, ph, '[data-colour="protea"]');
      const s = ph.base ??= Math.max(ph.f.contentDocument.querySelector(".sample").offsetHeight, top(ph, ".chips") + ph.f.contentDocument.querySelector(".chips").offsetHeight + 12 - L[3]), a = top(ph, "#sv-inside", 80), b = top(ph, "#sv-doors", 80); go(ph, t < T.scroll ? s : s + io((t - T.scroll) / 0.6) * (a - s) + io((t - T.scroll - 1.5) / 0.7) * (b - a));
      end.style.opacity = clamp((t - T.end) / 0.25); end.firstChild.style.transform = `translateY(${(1 - ease((t - T.end) / 0.6)) * 60}px)`;
    }, sounds: [["roll", 0, 1.8, 3], ["tap", T.tap1], ["roll", T.tap1 + 0.07, D, 3], ["tap", T.tap2], ["roll", T.tap2 + 0.07, D, 3], ["swish", T.scroll], ["swish", T.scroll + 1.5], ["end", T.end]] };
  },
  // 2. VIDEO: the quote writes itself
  "2-quote-writes-itself": () => {
    setColour("algoa"); under.style.background = C.algoa; under.style.color = "#fff"; roll(1);
    const L = { story: [70, 566, 590, 1040], feed: [64, 296, 520, 724], square: [56, 60, 500, 800] }[F], B = { story: [480, 744, 530], feed: [500, 620, 520], square: [500, 560, 524] }[F];
    const says = ["Your customer taps.", "The message writes itself.", "You get a quote you can answer."].map(s => both(`<div class="say">${s}</div>`));
    const ph = phone(L[0], L[1], L[2], L[3], "/?colour=algoa#quote"); const bub = el(`<div id="bubble" style="left:${B[0]}px;top:${B[1]}px;width:${B[2]}px"></div>`, root); tapEl();
    kicker() || both(`<p class="note" style="bottom:42px">${MADE}</p>`); const end = ending("Websites that get the details first.", "By Tarnfield, a two-person studio.<br><b>tarnfieldstudio.com</b>");
    const steps = [["job", "Outside walls", 1.0], ["size", "The whole house", 2.2], ["suburb", "Walmer", 3.4], ["timing", "As soon as you can", 4.9], ["name", "Thandi", 6.1]], endAt = 9.6; let lines = 0, popAt = -9;
    return { length: 12.6, start: "quote", seek(t, act) {
      for (const [i, a, b] of [[0, -1, 2.75], [1, 2.8, 6.95], [2, 7, 99]]) says[i].forEach(e => show(e, t, a, b));
      const d = ph.f.contentDocument, y0 = top(ph, "#q-job", 130), y1 = top(ph, "#q-timing", 330); go(ph, y0 + io((t - 2.7) / 0.6) * (y1 - y0) * 0.6 + io((t - 4.1) / 0.6) * (y1 - y0) * 0.4);
      for (const [id, v, at] of steps) { const i = d.querySelector("#q-" + id); let want = t >= at ? v : ""; if (i.tagName === "INPUT" && t >= at) want = v.slice(0, Math.ceil((t - at) / 0.075)); if (i.value !== want) { i.value = want; i.dispatchEvent(new Event("input", { bubbles: true })); } }
      const cur = steps.find(s => t < s[2] + 0.45); if (cur) tapAt(t, cur[2], ph, "#q-" + cur[0]);
      const txt = d.querySelector("#q-preview").textContent, n = txt.split("\n").length; if (n !== lines) { lines = n; popAt = t; } bub.textContent = txt;
      const k = ease((t - 0.35) / 0.4); bub.style.opacity = k; bub.style.transform = `translateY(${(1 - k) * 60}px) scale(${1 + 0.035 * Math.sin(clamp((t - popAt) / 0.28) * Math.PI)})`;
      end.style.opacity = clamp((t - endAt) / 0.25); end.firstChild.style.transform = `translateY(${(1 - ease((t - endAt) / 0.6)) * 60}px)`;
    }, sounds: [["swish", 0.3], ...steps.map(s => ["tap", s[2]]), ...[3.4, 6.1].flatMap(a => [1, 2, 3, 4, 5].map(i => ["key", a + i * 0.075])), ["sent", 7.0], ["end", endAt]] };
  },
  // 3. PICTURE: a fresh coat
  "3-fresh-coat": () => {
    setColour("aloe");
    both(`<div class="say" style="font-size:${{ story: 112, feed: 124, square: 108 }[F]}px">Does your website need a fresh coat?</div>`);
    const w = { story: 900, feed: 900, square: 790 }[F]; laptop((W - w) / 2, { story: 730, feed: 530, square: 388 }[F], w, "/");
    if (!kicker()) { both(`<p class="note" style="bottom:40px;left:${safe.x + 300}px;font-size:21px">${TWO}</p>`); brand(safe.x, H - 96); }
    return { still: true, start: "mid", run: 560, seek() { roll(F === "story" ? 0.8 : 0.752); } };
  },
  // 4. PICTURE: made for the phone in your customer's hand
  "4-on-their-phone": () => {
    setColour("fynbos"); roll(1); both(`<div class="say" style="${F === "feed" ? "font-size:100px" : ""}">Your customers are on their phones.<small>So that's where we start.</small></div>`);
    const G = { story: [500, 690], feed: [392, 412], square: [330, 400] }[F], w = G[0], vh = { story: 844, feed: 844, square: 740 }[F], cx = W / 2, sx = { story: 400, feed: 322, square: 316 }[F];
    const ps = [phone(cx - w / 2 - sx, G[1] + 56, w, vh, "/?colour=fynbos#paint", -5), phone(cx - w / 2 + sx, G[1] + 56, w, vh, "/?colour=fynbos#services", 5), phone(cx - w / 2, G[1], w, vh, "/?colour=fynbos")];
    if (!kicker()) { const bar = el(`<div style="position:absolute;left:0;right:0;bottom:0;height:${F === "feed" ? 116 : 104}px;background:var(--c);z-index:3"></div>`, root); const b = brand(safe.x, H - (F === "feed" ? 88 : 80)); b.style.zIndex = 4; const n = el(`<p class="note" style="z-index:4;color:#fff;bottom:${F === "feed" ? 30 : 24}px;left:${safe.x + 320}px;text-align:right">${TWO}</p>`, root); }
    return { still: true, start: "done", run: 4200, seek() { go(ps[0], top(ps[0], "#p-litres", 560)); go(ps[1], top(ps[1], "#sv-outside", 90)); } };
  },
  // 5. PICTURE: local (only for ads shown around Port Elizabeth)
  "5-local": () => {
    setColour("kingfisher"); roll(1); both(`<div class="say" style="font-size:${{ story: 116, feed: 126, square: 116 }[F]}px">Need a website<br>in PE?<small>Josh from Tarnfield lives here too.</small></div>`);
    const w = { story: 880, feed: 880, square: 800 }[F]; if (F === "story") phone((W - 660) / 2, 740, 660, 844, "/?colour=kingfisher"); else laptop((W - w) / 2, { feed: 520, square: 400 }[F], w, "/?colour=kingfisher");
    if (!kicker()) { both(`<p class="note" style="bottom:34px;left:${safe.x + 320}px;text-align:right">${TWO}</p>`); brand(safe.x, H - 96); }
    return { still: true, start: "done", run: 4600, seek() {} };
  }
};
const A = ADS[AD](); window.ad = { length: A.length || 0, still: !!A.still, start: A.start, run: A.run || 0, sounds: A.sounds || [] };
window.seek = t => { const act = []; A.seek(t, act); return act; };
window.click = (sel, i = 0) => frames[i].contentDocument.querySelector(sel).click();
// Drives the site's own transitions by the film clock, so they play at the right speed in the video.
const seen = new Map();
window.tick = ms => { for (const f of frames) for (const a of f.contentDocument.getAnimations()) { if (!seen.has(a)) { seen.set(a, 0); a.pause(); } const v = seen.get(a) + ms, end = a.effect.getComputedTiming().endTime; seen.set(a, v); if (v >= end) a.finish(); else a.currentTime = v; } };
Promise.all([document.fonts.load("900 50px SG"), document.fonts.load("700 50px SG"), document.fonts.load('600 30px "Instrument Sans"'), ...frames.map(f => new Promise(r => f.addEventListener("load", r)))]).then(() => { window.ready = true; });
