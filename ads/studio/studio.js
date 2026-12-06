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
// A realistic modern phone (no maker's logo or name): metal frame, thin even black edge, pill cut-out, status bar, side buttons, glass glare.
const SIG = `<svg viewBox="0 0 18 12"><rect y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" width="3" height="12" rx="1" fill="currentColor"/></svg>`;
const WIFI = `<svg viewBox="0 0 16 12"><path fill="currentColor" d="M8 2.2c2.4 0 4.6.9 6.3 2.4l1.2-1.3A11 11 0 0 0 8 .4 11 11 0 0 0 .5 3.3l1.2 1.3A9.3 9.3 0 0 1 8 2.2Zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3A7.4 7.4 0 0 0 8 4a7.4 7.4 0 0 0-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4Zm0 3.5c.5 0 1 .2 1.3.5L8 11.5 6.7 9.8c.3-.3.8-.5 1.3-.5Z"/></svg>`;
const BATT = `<svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/><path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4Z" fill="currentColor" fill-opacity=".45"/></svg>`;
function phone(x, y, w, vh, url, rot = 0, parent = root) {
  const fr = w * 0.0095, bz = w * 0.026, ins = fr + bz, s = (w - 2 * ins) / 390, sb = 47 * s;
  const p = el(`<div class="phone" style="left:${x}px;top:${y}px;width:${w}px;height:${vh * s + sb + 2 * ins}px;--r:${w * 0.165}px;--fr:${fr}px;--bz:${bz}px;--sb:${sb}px;transform:rotate(${rot}deg)"><i class="btn l" style="top:16%;height:4.6%"></i><i class="btn l" style="top:24%;height:8%"></i><i class="btn l" style="top:34%;height:8%"></i><i class="btn r" style="top:27%;height:12.5%"></i><div class="bezel"><div class="scr"><div class="sb"><span>9:41</span><span>${SIG}${WIFI}${BATT}</span></div><div class="view"></div><div class="isl"></div><div class="glare"></div></div></div></div>`, parent);
  p.view = p.querySelector(".view"); if (url) p.f = screen(p.view, 390, vh, w - 2 * ins, url); p.s = s; p.x = x + ins; p.y = y + ins + sb; p.vh = vh; return p;
}
// Made-up businesses for the "every kind of business" moments. Our own designs and drawings, no photos.
const MOCK = {
  bakery: vh => `<div class="mk" style="height:${vh}px;background:#f5e9d8;color:#3a1d0d;font-family:Georgia,serif"><div style="display:flex;justify-content:space-between;align-items:center;padding:18px 22px"><b style="font-size:25px;letter-spacing:-.5px;font-style:italic">Crumblark</b><span style="font:600 13px 'Instrument Sans';background:#3a1d0d;color:#f5e9d8;padding:9px 16px;border-radius:99px">Order</span></div><div style="padding:22px 22px 0"><div style="font:600 12px 'Instrument Sans';letter-spacing:.14em;text-transform:uppercase;color:#a0522d">Out of the oven at 5 am</div><h1 style="font-size:52px;line-height:.98;font-style:italic;font-weight:700;margin:12px 0 16px;letter-spacing:-1.6px">Bread worth waking up for.</h1><p style="font:400 16px/1.45 'Instrument Sans';margin:0 0 22px;color:#5b3a22">Sourdough, rolls and koeksisters, baked fresh every morning.</p><span style="display:inline-block;font:600 16px 'Instrument Sans';background:#a0522d;color:#fff;padding:15px 24px;border-radius:99px">Order on WhatsApp</span></div><div style="margin:30px 22px 0;height:250px;border-radius:30px;background:radial-gradient(circle at 50% 115%,#f0c27e,#dc9446 55%,#b9692b);position:relative;overflow:hidden"><svg viewBox="0 0 300 190" style="position:absolute;left:50%;bottom:-14px;width:310px;margin-left:-155px"><ellipse cx="150" cy="150" rx="132" ry="92" fill="#7a3f17"/><ellipse cx="150" cy="140" rx="124" ry="82" fill="#c27a35"/><ellipse cx="135" cy="112" rx="80" ry="38" fill="#d79650" opacity=".7"/><path d="M78 118q30-34 62-12M130 100q30-34 62-12M182 112q26-28 52-9" stroke="#f6dfb3" stroke-width="10" fill="none" stroke-linecap="round"/></svg></div><div style="display:flex;gap:10px;padding:18px 22px;font:600 14px 'Instrument Sans'"><span style="flex:1;background:#fff;border-radius:16px;padding:14px">Sourdough<br><b style="color:#a0522d">R65</b></span><span style="flex:1;background:#fff;border-radius:16px;padding:14px">Koeksisters<br><b style="color:#a0522d">R40 for 6</b></span></div></div>`,
  gym: vh => `<div class="mk" style="height:${vh}px;background:#0c0c0c;color:#fff;font-family:Impact,'Arial Narrow',sans-serif"><div style="display:flex;justify-content:space-between;align-items:center;padding:18px 22px"><b style="font-size:28px;letter-spacing:1px;color:#c6f432;font-weight:400">LIFTLARK</b><span style="font:600 13px 'Instrument Sans';border:2px solid #c6f432;color:#c6f432;padding:8px 15px;border-radius:99px">Join</span></div><div style="padding:16px 22px 0"><span style="font:700 12px 'Instrument Sans';letter-spacing:.12em;background:#c6f432;color:#0c0c0c;padding:6px 10px;border-radius:4px">FIRST WEEK FREE</span><h1 style="font-size:84px;line-height:.9;font-weight:400;margin:16px 0 18px;letter-spacing:.5px">TRAIN<br>HARDER.<br><span style="color:#c6f432">FEEL<br>BETTER.</span></h1><span style="display:inline-block;font:700 16px 'Instrument Sans';background:#c6f432;color:#0c0c0c;padding:16px 26px;border-radius:12px">Join on WhatsApp</span></div><div style="margin:30px 0 0;height:34px;background:repeating-linear-gradient(-45deg,#c6f432 0 16px,#0c0c0c 16px 32px)"></div><div style="padding:20px 22px;font:600 16px 'Instrument Sans'">${[["06:00", "HIIT"], ["12:15", "Spin"], ["17:30", "Strength"]].map(([a, b]) => `<div style="display:flex;justify-content:space-between;padding:13px 0;border-bottom:1px solid #2a2a2a"><span style="color:#c6f432">${a}</span><span>${b}</span></div>`).join("")}</div></div>`,
  salon: vh => `<div class="mk" style="height:${vh}px;background:#fbe4e6;color:#6d1832;font-family:Georgia,serif"><div style="display:flex;justify-content:space-between;align-items:center;padding:18px 22px"><b style="font-size:26px;font-style:italic;font-weight:400">Curllark</b><span style="font:600 13px 'Instrument Sans';background:#6d1832;color:#fbe4e6;padding:9px 16px;border-radius:99px">Book</span></div><div style="margin:8px 22px 0;height:270px;border-radius:200px 200px 18px 18px;background:linear-gradient(160deg,#f2b5c2,#c4587a);position:relative;overflow:hidden"><svg viewBox="0 0 340 270" style="position:absolute;inset:0;width:100%;height:100%"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"><path d="M60 280C60 170 120 110 170 110s110 60 110 170"/><path d="M95 280c0-90 35-135 75-135s75 45 75 135"/><path d="M130 280c0-55 18-90 40-90s40 35 40 90"/></g><circle cx="170" cy="70" r="22" fill="#fff" opacity=".9"/></svg></div><div style="padding:22px 22px 0"><h1 style="font-size:48px;line-height:1;font-weight:400;margin:0 0 16px;letter-spacing:-1px">Hair that turns heads.</h1>${[["Cut and blow-dry", "R350"], ["Colour", "from R650"], ["Braids", "from R500"]].map(([a, b]) => `<div style="display:flex;justify-content:space-between;font:600 16px 'Instrument Sans';padding:10px 0;border-bottom:1px solid #eab8c1"><span>${a}</span><span>${b}</span></div>`).join("")}<span style="display:inline-block;margin-top:20px;font:600 16px 'Instrument Sans';background:#6d1832;color:#fff;padding:15px 24px;border-radius:99px">Book a chair</span></div></div>`,
  yours: vh => `<div class="mk" style="height:${vh}px;background:#f1f1f1;color:#9a9a9a;font:600 15px 'Instrument Sans';padding:18px 22px"><div style="display:flex;justify-content:space-between"><span style="width:120px;height:26px;border-radius:8px;background:#dcdcdc"></span><span style="width:64px;height:32px;border-radius:99px;background:#dcdcdc"></span></div><div style="margin-top:34px;height:300px;border:4px dashed #c4c4c4;border-radius:26px;display:grid;place-items:center;text-align:center;font:900 34px/1.05 SG;letter-spacing:-1px;color:#a9a9a9">YOUR<br>BUSINESS<br>HERE</div>${[300, 340, 220].map(w => `<div style="margin-top:18px;width:${w}px;height:18px;border-radius:9px;background:#dcdcdc"></div>`).join("")}<div style="margin-top:26px;width:200px;height:52px;border-radius:99px;background:#d2d2d2"></div></div>`,
};
// What the offer says. The price goes in only once Josh has chosen it.
// Josh: R2,999 launch deal, R3,500 after it (5 December 2026). The deal ends 1 January 2027, written as "R2,999" (6 December 2026).
// Honest wording (Consumer Protection Act): the deal has a real end date and the later price is stated, not a made-up "was" price.
// After 1 January 2027 the ads must be remade at R3,500 before they run again.
const PRICE = "R2,999", LATER = "R3,500", ENDS = "1 January 2027", OFFER = "One-page websites, built and set up for you.", DEAL = `<b>${PRICE}</b> launch price<span>Offer ends ${ENDS}, then ${LATER}. No monthly fees.</span>`;
const WA = `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3c5 0 9 3.4 9 7.7s-4 7.7-9 7.7c-1 0-2-.1-2.9-.4L4.5 20.5l1.1-3.8C4 15.3 3 13.1 3 10.7 3 6.4 7 3 12 3Z"/></svg>`; // a plain chat bubble, not WhatsApp's logo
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
const back = x => 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2;
// The last card of every video: Tarnfield, the offer, the price and WhatsApp.
function offerEnd() {
  const e = el(`<div class="fill" id="end"><div class="offer" style="top:${{ story: 380, feed: 140, square: 70 }[F]}px"><div class="logo">${MARK("#f5f5f7", "#f2c230")}<span>Tarnfield</span></div><h2>${OFFER}</h2><div class="deal">${DEAL}</div><div class="wa">${WA}<span>Message us on WhatsApp</span></div><small>tarnfieldstudio.com</small></div></div>`, root);
  el(`<div class="note" style="${F === "story" ? "top:276px" : "bottom:40px;text-align:center"};color:#fff">${MADE}</div>`, e); return e;
}
function endAt(end, t, E) {
  end.style.opacity = clamp((t - E) / 0.3); const o = end.querySelector(".offer"), lg = o.querySelector(".logo"), k = clamp((t - E - 0.1) / 0.5); lg.style.transform = `scale(${0.4 + 0.6 * back(k)})`;
  show(o.querySelector("h2"), t, E + 0.35); const d = o.querySelector(".deal"), kd = clamp((t - E - 0.8) / 0.45); d.style.opacity = clamp(kd * 4); d.style.transform = `rotate(-2deg) scale(${0.4 + 0.6 * back(kd)})`;
  show(o.querySelector(".wa"), t, E + 1.25); show(o.querySelector("small"), t, E + 1.6);
}
// The offer on the picture ads: a tilted price sticker over the corner of the phone or laptop.
const sticker = (x, y, rot = 5, k = 1) => el(`<div class="sticker" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg) scale(${k})"><span>One-page website,<br>set up for you</span><b>${PRICE}</b><small>Launch price. Offer ends ${ENDS}, then ${LATER}. No monthly fees.</small></div>`, root);
const brand = (x, y, c = "#fff", m = "#fff") => el(`<div class="brand" style="left:${x}px;top:${y}px;color:${c}">${MARK(c, m)}<span>Tarnfield</span></div>`, root);

const ADS = {
  // 1. VIDEO: the website paints itself, and so does the whole ad
  "1-paints-itself": () => {
    const L = { story: [(W - 600) / 2, 560, 600, 700], feed: [(W - 520) / 2, 300, 520, 700], square: [W - 530, 60, 470, 800] }[F];
    const says = ["This website paints itself.", "Tap a colour. It all changes.", "What could yours do?"].map(s => both(`<div class="say">${s}</div>`));
    const ph = phone(L[0], L[1], L[2], L[3], "/"); tapEl(); const end = offerEnd();
    kicker() || both(`<p class="note" style="bottom:42px;text-align:center">${MADE}</p>`);
    const T = { tap1: 3.6, scroll: 8.3, end: 10.3 }, D = 4.3; // D matches the site's own repaint on a phone: one tap, played out in full
    return { length: 14.9, start: "painting", seek(t, act) {
      for (const [i, a, b] of [[0, -1, 3.35], [1, 3.4, 8.15], [2, 8.2, 99]]) says[i].forEach(e => show(e, t, a, b));
      if (t < T.tap1) { if (!did("c0")) setColour("aloe"); roll(clamp((t + 0.3) / 2.1)); }
      if (t >= T.tap1 && !did("a")) { act.push({ click: '[data-colour="algoa"]' }); under.style.background = C.aloe; under.style.color = "#fff"; setColour("algoa"); }
      if (t >= T.tap1) roll(clamp((t - T.tap1 - 0.07) / D));
      if (t > 2.9 && t < T.tap1 + 0.6) tapAt(t, T.tap1, ph, '[data-colour="algoa"]');
      const s = ph.base ??= Math.max(ph.f.contentDocument.querySelector(".sample").offsetHeight, top(ph, ".chips") + ph.f.contentDocument.querySelector(".chips").offsetHeight + 12 - L[3]), a = top(ph, "#sv-inside", 80), b = top(ph, "#sv-doors", 80); go(ph, t < T.scroll ? s : s + io((t - T.scroll) / 0.6) * (a - s) + io((t - T.scroll - 1.1) / 0.7) * (b - a));
      endAt(end, t, T.end);
    }, sounds: [["roll", 0, 1.8, 3], ["tap", T.tap1], ["roll", T.tap1 + 0.07, D, 3], ["swish", T.scroll], ["swish", T.scroll + 1.1], ["end", T.end], ["pop", T.end + 0.8], ["pop", T.end + 1.25]] };
  },
  // 2. VIDEO: the quote writes itself
  "2-quote-writes-itself": () => {
    setColour("algoa"); under.style.background = C.algoa; under.style.color = "#fff"; roll(1);
    const L = { story: [70, 566, 590, 1040], feed: [64, 296, 520, 660], square: [56, 60, 500, 800] }[F], B = { story: [480, 744, 530], feed: [500, 620, 520], square: [500, 560, 524] }[F];
    const says = ["Your customer taps.", "The message writes itself.", "You get a quote you can answer."].map(s => both(`<div class="say">${s}</div>`));
    const ph = phone(L[0], L[1], L[2], L[3], "/?colour=algoa#quote"); const bub = el(`<div id="bubble" style="left:${B[0]}px;top:${B[1]}px;width:${B[2]}px"></div>`, root); tapEl();
    kicker() || both(`<p class="note" style="bottom:42px">${MADE}</p>`); const end = offerEnd();
    const steps = [["job", "Outside walls", 1.15], ["size", "The whole house", 2.55], ["suburb", "Walmer", 3.9], ["timing", "As soon as you can", 5.65], ["name", "Thandi", 7.0]], E2 = 10.4; let lines = 0, popAt = -9;
    return { length: 14.9, start: "quote", seek(t, act) {
      for (const [i, a, b] of [[0, -1, 3.15], [1, 3.2, 7.55], [2, 7.6, 99]]) says[i].forEach(e => show(e, t, a, b));
      const d = ph.f.contentDocument, y0 = top(ph, "#q-job", 130), y1 = top(ph, "#q-timing", 330); go(ph, y0 + io((t - 3.1) / 0.6) * (y1 - y0) * 0.6 + io((t - 4.7) / 0.6) * (y1 - y0) * 0.4);
      for (const [id, v, at] of steps) { const i = d.querySelector("#q-" + id); let want = t >= at ? v : ""; if (i.tagName === "INPUT" && t >= at) want = v.slice(0, Math.ceil((t - at) / 0.075)); if (i.value !== want) { i.value = want; i.dispatchEvent(new Event("input", { bubbles: true })); } }
      const cur = steps.find(s => t < s[2] + 0.45); if (cur) tapAt(t, cur[2], ph, "#q-" + cur[0]);
      const txt = d.querySelector("#q-preview").textContent, n = txt.split("\n").length; if (n !== lines) { lines = n; popAt = t; } bub.textContent = txt;
      const k = ease((t - 0.35) / 0.4); bub.style.opacity = k; bub.style.transform = `translateY(${(1 - k) * 60}px) scale(${1 + 0.035 * Math.sin(clamp((t - popAt) / 0.28) * Math.PI)})`;
      endAt(end, t, E2);
    }, sounds: [["swish", 0.3], ...steps.map(s => ["tap", s[2]]), ...[3.9, 7.0].flatMap(a => [1, 2, 3, 4, 5].map(i => ["key", a + i * 0.075])), ["sent", 8.0], ["end", E2], ["pop", E2 + 0.8], ["pop", E2 + 1.25]] };
  },
  // 3. PICTURE: a fresh coat
  "3-fresh-coat": () => {
    setColour("aloe");
    both(`<div class="say" style="right:${W * 0.36}px;font-size:${{ story: 112, feed: 112, square: 96 }[F]}px">Does your website need a fresh coat?</div>`);
    const w = { story: 900, feed: 900, square: 790 }[F]; laptop((W - w) / 2, { story: 880, feed: 560, square: 420 }[F], w, "/");
    ({ story: () => sticker(610, 820), feed: () => sticker(640, 400), square: () => sticker(680, 250, 5, 0.8) })[F]();
    if (!kicker()) { both(`<p class="note" style="bottom:40px;left:${safe.x + 300}px;font-size:21px">${TWO}</p>`); brand(safe.x, H - 96); }
    return { still: true, start: "mid", run: 560, seek() { roll(0.752); } };
  },
  // 4. PICTURE: made for the phone in your customer's hand
  "4-on-their-phone": () => {
    setColour("fynbos"); roll(1); both(`<div class="say" style="${F === "feed" ? "font-size:100px" : ""}">Your customers are on their phones.<small>So we build for phones first.</small></div>`);
    ({ story: () => sticker(600, 640), feed: () => sticker(620, 330), square: () => sticker(690, 210, 5, 0.8) })[F]();
    const G = { story: [500, 690], feed: [392, 412], square: [330, 400] }[F], w = G[0], vh = { story: 844, feed: 844, square: 740 }[F], cx = W / 2, sx = { story: 400, feed: 322, square: 316 }[F];
    const ps = [phone(cx - w / 2 - sx, G[1] + 56, w, vh, "/?colour=fynbos#paint", -5), phone(cx - w / 2 + sx, G[1] + 56, w, vh, "/?colour=fynbos#services", 5), phone(cx - w / 2, G[1], w, vh, "/?colour=fynbos")];
    if (!kicker()) { const bar = el(`<div style="position:absolute;left:0;right:0;bottom:0;height:${F === "feed" ? 116 : 104}px;background:var(--c);z-index:3"></div>`, root); const b = brand(safe.x, H - (F === "feed" ? 88 : 80)); b.style.zIndex = 4; const n = el(`<p class="note" style="z-index:4;color:#fff;bottom:${F === "feed" ? 30 : 24}px;left:${safe.x + 320}px;text-align:right">${TWO}</p>`, root); }
    return { still: true, start: "done", run: 4200, seek() { go(ps[0], top(ps[0], "#p-litres", 560)); go(ps[1], top(ps[1], "#sv-outside", 90)); } };
  },
  // 5. PICTURE: local (only for ads shown around Port Elizabeth)
  "5-local": () => {
    setColour("kingfisher"); roll(1); both(`<div class="say" style="font-size:${{ story: 116, feed: 126, square: 116 }[F]}px">Need a website<br>in PE?<small>Josh from Tarnfield lives here too.</small></div>`);
    const w = { story: 880, feed: 880, square: 800 }[F]; if (F === "story") phone((W - 660) / 2, 740, 660, 844, "/?colour=kingfisher"); else laptop((W - w) / 2, { feed: 560, square: 420 }[F], w, "/?colour=kingfisher");
    ({ story: () => sticker(600, 700), feed: () => sticker(630, 420), square: () => sticker(700, 345, 5, 0.72) })[F]();
    if (!kicker()) { both(`<p class="note" style="bottom:34px;left:${safe.x + 320}px;text-align:right">${TWO}</p>`); brand(safe.x, H - 96); }
    return { still: true, start: "done", run: 4600, seek() {} };
  },
  // 6. VIDEO: websites whip past, stop on "yours", and a giant pink roller paints over everything. Tarnfield pops out of the paint.
  "6-big-roller": () => {
    const PINK = "#e0347c"; setColour("protea"); root.style.setProperty("--c", PINK); roller.style.filter = "drop-shadow(30px 40px 30px rgb(0 0 0 / .35)) brightness(1.18) saturate(1.2)";
    const L = { story: [(W - 500) / 2, 560, 500, 760], feed: [(W - 440) / 2, 330, 440, 760], square: [(W - 380) / 2, 250, 380, 700] }[F];
    const BG = ["#f5e9d8", "#0c0c0c", "#fbe4e6", "#e4e4e4"], INK = ["#3a1d0d", "#c6f432", "#6d1832", "#111"];
    const fs = { story: 150, feed: 140, square: 120 }[F], says = ["Bakeries.", "Gyms.", "Salons.", "Yours next?"].map(s => el(`<div class="say" style="font-size:${fs}px">${s}</div>`, under));
    const ph = phone(L[0], L[1], L[2], L[3], null, 0, under), strip = el(`<div class="strip" style="filter:url(#mb)">${["bakery", "gym", "salon", "yours"].map(k => MOCK[k](L[3])).join("")}</div>`, ph.view);
    const blur = el(`<svg width="0" height="0" style="position:absolute"><filter id="mb" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="0 0"/></filter></svg>`, root).querySelector("feGaussianBlur");
    const card = el(`<div class="offer" style="top:${{ story: 370, feed: 130, square: 80 }[F]}px"><div class="logo">${MARK("#fff", "#f2c230")}<span>Tarnfield</span></div><h2>${OFFER}</h2><div class="deal">${DEAL}</div><div class="wa">${WA}<span>Message us on WhatsApp</span></div></div>`, coat);
    const note = "Sample designs by Tarnfield. These businesses are made up.";
    if (F === "story") [under, coat].forEach(l => el(`<p class="note" style="top:276px">${note}</p>`, l)); else [under, coat].forEach(l => el(`<p class="note" style="bottom:40px;text-align:center">${note}</p>`, l));
    const back = x => { const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
    const SEG = [[-0.4, 0.24, -0.8, 0], [1.25, 0.22, 0, 1], [2.45, 0.22, 1, 2], [3.65, 0.3, 2, 3]], P0 = 4.9, PD = 3.0, POP = 7.7;
    const pos = t => { let v = -0.8; for (const [a, d, f, to] of SEG) if (t >= a) v = f + (to - f) * (to === 3 ? back(clamp((t - a) / d)) : io((t - a) / d)); return v; };
    return { length: 14.2, seek(t) {
      const v = pos(t), speed = Math.abs(pos(t + 0.012) - pos(t - 0.012)) / 0.024, i = clamp(Math.round(v), 0, 3);
      strip.style.transform = `scale(${ph.s}) translateX(${-v * 390}px)`; blur.setAttribute("stdDeviation", `${Math.min(26, speed * 3.2)} 0`);
      under.style.background = BG[i]; under.style.color = INK[i]; ph.style.transform = `rotate(${(-Math.min(1, speed / 7) * 3).toFixed(2)}deg) scale(${1 + 0.02 * Math.min(1, speed / 7)})`;
      says.forEach((e, k) => { e.style.opacity = k === i ? 1 : 0; e.style.transform = k === i ? `scale(${1 + 0.06 * clamp(1 - (t - SEG[k][0] - 0.1) / 0.25)})` : ""; e.style.transformOrigin = "0 50%"; });
      roll(clamp((t - P0) / PD), 2);
      const lg = card.querySelector(".logo"), k = clamp((t - POP) / 0.5); lg.style.opacity = clamp(k * 4); lg.style.transform = `scale(${0.3 + 0.7 * back(k)})`;
      show(card.querySelector("h2"), t, POP + 0.4); const d = card.querySelector(".deal"), kd = clamp((t - POP - 0.95) / 0.45); d.style.opacity = clamp(kd * 4); d.style.transform = `rotate(-2deg) scale(${0.4 + 0.6 * back(kd)})`;
      const wa = card.querySelector(".wa"); show(wa, t, POP + 1.45); if (t > POP + 2.2) wa.style.transform = `scale(${1 + 0.035 * Math.sin((t - POP - 2.2) * 5) ** 2})`;
    }, sounds: [["swish", 0], ["swish", 1.25], ["swish", 2.45], ["swish", 3.65], ["tap", 3.9], ["roll", P0, PD, 2], ["pop", POP], ["end", POP + 0.4], ["pop", POP + 0.95], ["pop", POP + 1.45]] };
  },
  // 7. VIDEO: an ugly old website cracks, a scraper peels it off in strips, and a fresh new site is underneath.
  "7-peel-off": () => {
    setColour("aloe"); under.style.background = "#ece6db"; under.style.color = "#2a2520"; coat.style.clipPath = "inset(100% 0 0 0)";
    const L = { story: [(W - 500) / 2, 560, 500, 760], feed: [(W - 440) / 2, 300, 440, 760], square: [(W - 380) / 2, 250, 380, 700] }[F], vh = L[3];
    const say = (l, s) => el(`<div class="say">${s}</div>`, l), s1 = say(under, "Is your website stuck in 2009?"), s2 = say(under, "Scrape it off."), s3 = say(coat, "Start fresh.");
    const ph = phone(L[0], L[1], L[2], L[3], "/"), s = ph.s;
    let cracks = ""; for (let c = 0; c < 7; c++) { let x = 30 + noise(c, 1) * 330, y = 40 + noise(c, 2) * (vh - 80), d = `M${x.toFixed(0)} ${y.toFixed(0)}`; for (let k = 0; k < 9; k++) { x += (noise(c, k + 3) - 0.5) * 70; y += 18 + noise(c, k + 13) * 30; d += `L${x.toFixed(0)} ${y.toFixed(0)}`; } cracks += `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; }
    const OLD = `<div style="width:390px;height:${vh}px;background:repeating-linear-gradient(45deg,#bdbdbd 0 2px,#c6c6c6 2px 4px);font-family:'Times New Roman',serif;color:#000;position:relative;overflow:hidden">
      <div style="background:linear-gradient(#000080,#1084d0);color:#ff0;font:700 30px/1.1 'Comic Sans MS',cursive;text-align:center;padding:18px 8px;text-shadow:2px 2px 0 #f00">Welcome to Paintlark Painters!!!</div>
      <div style="background:#000;color:#f00;font:700 15px 'Courier New',monospace;white-space:nowrap;overflow:hidden;padding:5px 0"><span class="mq" style="display:inline-block">*** BEST PRICES IN TOWN *** PHONE NOW FOR A QUOTE *** WE PAINT EVERYTHING *** BEST PRICES IN TOWN *** PHONE NOW ***</span></div>
      <div style="display:flex;gap:4px;padding:8px">${["Home", "About Us", "Services", "Contact"].map(b => `<span style="flex:1;text-align:center;font:13px Arial;background:#dcdcdc;border:2px outset #fff;padding:6px 0;color:#00e;text-decoration:underline">${b}</span>`).join("")}</div>
      <div style="display:flex;gap:10px;padding:6px 10px"><div style="flex:none;width:130px;height:112px;background:#fff;border:2px inset #888;display:grid;place-items:center;text-align:center;font:11px Arial;color:#777">[image]<br>photo1.jpg</div><p style="font-size:14px;line-height:1.25;margin:0">Paintlark Painters was established to provide painting services to our valued customers. We do inside and outside painting. Please phone us for a quote. Fax also available.</p></div>
      <div style="margin:12px 10px 6px;text-align:center;font:700 24px 'Comic Sans MS',cursive;color:#d0d"><span class="blink" style="color:#f00">NEW!</span> Now doing roofs!!</div>
      <div style="margin:8px 10px;height:28px;background:repeating-linear-gradient(-45deg,#ffd400 0 14px,#111 14px 28px)"></div><div style="text-align:center;font:700 17px Arial;margin:6px 0">UNDER CONSTRUCTION</div>
      <div style="text-align:center;font:14px 'Times New Roman';margin-top:14px">You are visitor number <span style="background:#000;color:#0f0;font:700 16px 'Courier New';padding:2px 6px;letter-spacing:2px">000127</span></div>
      <div style="text-align:center;font:italic 13px 'Times New Roman';margin-top:14px;color:#333">Best viewed at 800 x 600. Last updated 14/03/2009</div><div style="text-align:center;margin-top:14px;font:14px Arial;color:#00e;text-decoration:underline">Sign our guestbook!</div>
      <div class="age" style="position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at 30% 20%,rgb(150 110 40 / .18),rgb(90 70 30 / .38));mix-blend-mode:multiply"></div>
      <svg viewBox="0 0 390 ${vh}" style="position:absolute;inset:0;width:390px;height:${vh}px"><g fill="none" stroke="#2b2418" stroke-width="2.4" stroke-linejoin="bevel">${cracks}</g></svg></div>`;
    const wrap = el(`<div style="position:absolute;left:0;top:0;width:390px;height:${vh}px;transform:scale(${s});transform-origin:0 0"></div>`, ph.view), N = 3, SW = 390 / N;
    const strips = [...Array(N)].map((_, i) => el(`<div style="position:absolute;inset:0;clip-path:inset(0 ${390 - (i + 1) * SW}px 0 ${i * SW}px)">${OLD}</div>`, wrap));
    const curls = strips.map(() => el('<div class="curl"></div>', root)), FL = ["#c0c0c0", "#000080", "#ffd400", "#dcdcdc", "#1084d0", "#f4f4f4", "#ff0"];
    const flakes = []; for (let i = 0; i < N; i++) for (let k = 0; k < 10; k++) { const z = 10 + noise(i * 10 + k, 7) * 22, pts = [...Array(6)].map((_, j) => { const a = j / 6 * 6.283, r = 0.6 + noise(i * 10 + k, j) * 0.4; return `${(50 + Math.cos(a) * r * 50).toFixed(0)}% ${(50 + Math.sin(a) * r * 50).toFixed(0)}%`; }).join(","); flakes.push({ i, k, z, e: el(`<div class="flake" style="width:${z}px;height:${z * 0.8}px;background:${FL[(i * 10 + k) % FL.length]};clip-path:polygon(${pts})"></div>`, root) }); }
    const bw = SW * s * 1.18, scr = el(`<svg id="scraper" viewBox="0 0 200 330" style="width:${bw}px;height:${bw * 1.65}px"><defs><linearGradient id="bl" x1="0" x2="1"><stop offset="0" stop-color="#8e949b"/><stop offset=".45" stop-color="#eef1f4"/><stop offset=".7" stop-color="#b5bbc2"/><stop offset="1" stop-color="#7b8188"/></linearGradient><linearGradient id="hd" x1="0" x2="1"><stop offset="0" stop-color="#1b1b1b"/><stop offset=".4" stop-color="#4a4a4a"/><stop offset="1" stop-color="#121212"/></linearGradient></defs><rect x="70" y="0" width="60" height="150" rx="26" fill="url(#hd)"/><rect x="62" y="140" width="76" height="34" rx="8" fill="#c9a227"/><path d="M60 172H140L196 326H4Z" fill="url(#bl)"/><path d="M4 326H196" stroke="#fff" stroke-width="3" opacity=".7"/></svg>`, root);
    const S0 = 2.7, SD = 1.2, GAP = 1.45, CUT = S0 + (N - 1) * GAP + SD, at = i => S0 + i * GAP, line = (i, t) => io((t - at(i)) / SD) * (vh + 24) - 12;
    const cx = i => ph.x + (i + 0.5) * SW * s, place = (x, y, r) => { scr.style.transform = `translate(${x - bw / 2}px, ${y - bw * 1.65}px) rotate(${r}deg)`; };
    const end = offerEnd();
    if (F === "story") [under, coat].forEach(l => el(`<div class="note" style="top:276px;color:${l === under ? "#2a2520" : "#fff"}">${MADE}</div>`, l)); else [under, coat].forEach(l => el(`<div class="note" style="bottom:40px;text-align:center;color:${l === under ? "#2a2520" : "#fff"}">${MADE}</div>`, l));
    const E = 10.0, back = x => 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2;
    return { length: 14.6, start: "done", run: 2700, seek(t) {
      show(s1, t, -1, S0 - 0.05); show(s2, t, S0, CUT + 0.1); show(s3, t, CUT + 0.2);
      wrap.querySelectorAll(".mq").forEach(m => m.style.transform = `translateX(${-(t * 110) % 600}px)`); wrap.querySelectorAll(".blink").forEach(b => b.style.visibility = Math.floor(t * 2.5) % 2 ? "hidden" : "visible");
      wrap.querySelectorAll(".age").forEach(a => a.style.opacity = clamp((t - 0.5) / 1.2)); wrap.querySelectorAll("path[pathLength]").forEach((p, j) => p.setAttribute("stroke-dashoffset", 1 - io((t - 0.8 - (j % 7) * 0.15) / 0.9)));
      ph.style.transform = `scale(${1 + 0.025 * io(t / 2)})`;
      strips.forEach((st, i) => { const y = Math.max(0, line(i, t)); st.style.clipPath = `inset(${t < at(i) ? 0 : y}px ${390 - (i + 1) * SW}px 0 ${i * SW}px)`; st.style.display = t > at(i) + SD ? "none" : ""; });
      curls.forEach((c, i) => { const live = t >= at(i) && t <= at(i) + SD + 1.2, q = clamp((t - at(i)) / SD), drop = Math.max(0, t - at(i) - SD); c.style.display = live ? "" : "none"; if (!live) return;
        const y = line(i, Math.min(t, at(i) + SD)), hgt = (10 + q * 18) * s; c.style.width = SW * s + "px"; c.style.height = hgt + "px"; c.style.transform = `translate(${ph.x + i * SW * s}px, ${ph.y + Math.min(y, vh) * s - hgt * 0.3 + drop * 300 + drop * drop * 2400}px) rotate(${drop * 160 * (i % 2 ? 1 : -1)}deg)`; });
      flakes.forEach(({ i, k, e }) => { const born = at(i) + (k + 0.5) / 10 * SD, dt = t - born; if (dt < 0 || dt > 1.4) return e.style.display = "none"; e.style.display = "";
        const x0 = ph.x + (i * SW + 8 + noise(i * 10 + k, 3) * (SW - 16)) * s, y0 = ph.y + line(i, born) * s; e.style.transform = `translate(${x0 + (noise(i * 10 + k, 4) - 0.5) * 380 * dt}px, ${y0 + 150 * dt + 2300 * dt * dt}px) rotate(${(noise(i * 10 + k, 5) - 0.5) * 900 * dt}deg)`; });
      // the scraper: in from the top right, down each strip, lifting across to the next, then away
      if (t < S0 - 0.45 || t > CUT + 0.5) scr.style.opacity = 0; else { scr.style.opacity = 1; const jig = Math.sin(t * 95) * 1.3;
        if (t < S0) { const k = io((t - S0 + 0.45) / 0.45); place(W + 160 + (cx(0) - W - 160) * k, ph.y - 260 + 260 * k, -40 + 22 * k); }
        else if (t > CUT) { const k = io((t - CUT) / 0.5); place(cx(N - 1) + 500 * k, ph.y + vh * s + 300 * k, -18 + 30 * k); }
        else { const i = Math.min(N - 1, Math.floor((t - S0) / GAP)), inn = t - at(i); if (inn <= SD) place(cx(i), ph.y + line(i, t) * s, -18 + jig); else { const k = io((inn - SD) / (GAP - SD)); place(cx(i) + (cx(i + 1) - cx(i)) * k, ph.y + (vh * s + 10) * (1 - k) - 90 * Math.sin(k * Math.PI), -18 - 10 * Math.sin(k * Math.PI)); } } }
      coat.style.clipPath = `inset(${(1 - io((t - CUT - 0.05) / 0.55)) * 100}% 0 0 0)`;
      const a = 0, b = top(ph, "#sv-inside", 80); go(ph, a + io((t - CUT - 1.1) / 1.0) * (b - a));
      endAt(end, t, E);
    }, sounds: [["crack", 0.8], ["crack", 1.4], ["swish", S0 - 0.45], ...[0, 1, 2].map(i => ["scrape", at(i), SD]), ["swish", CUT + 0.05], ["swish", CUT + 1.1], ["end", E], ["pop", E + 0.8], ["pop", E + 1.25]] };
  }
};
const A = ADS[AD](); window.ad = { length: A.length || 0, still: !!A.still, start: A.start, run: A.run || 0, sounds: A.sounds || [] };
window.seek = t => { const act = []; A.seek(t, act); return act; };
window.click = (sel, i = 0) => frames[i].contentDocument.querySelector(sel).click();
// Drives the site's own transitions by the film clock, so they play at the right speed in the video.
const seen = new Map();
window.tick = ms => { for (const f of frames) for (const a of f.contentDocument.getAnimations()) { if (!seen.has(a)) { seen.set(a, 0); a.pause(); } const v = seen.get(a) + ms, end = a.effect.getComputedTiming().endTime; seen.set(a, v); if (v >= end) a.finish(); else a.currentTime = v; } };
Promise.all([document.fonts.load("900 50px SG"), document.fonts.load("700 50px SG"), document.fonts.load('600 30px "Instrument Sans"'), ...frames.map(f => new Promise(r => f.addEventListener("load", r)))]).then(() => { window.ready = true; });
