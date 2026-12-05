import { CONFIG, colourById, buildQuoteMessage, paintFor } from "./config.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)"), tallMq = matchMedia("(max-width: 700px), (max-aspect-ratio: 1/1)");
const night = () => (root.dataset.theme === "dark" ? "-night" : "");

/* ---------- the room pictures ---------- */
const hero = $(".hero"), under = $(".under"), coat = $(".coat"), roller = $(".roller");
const roomUnder = $("picture", under), roomCoat = $("picture", coat), front = $(".front");
function setRoom(pic, name) {
  const wide = `/img/room/wide-${name}${night()}`, img = $("img", pic);
  $("source", pic).srcset = `/img/room/tall-${name}${night()}.webp`;
  if (name !== "front") img.srcset = `${wide}-1200.webp 1200w, ${wide}.webp 1920w`;
  img.src = wide + ".webp"; pic.dataset.room = name;
  return img.decode().catch(() => {});
}
// With the dark choice saved, the page arrives with daytime pictures: swap them before painting.
const nightReady = () => Promise.all([roomUnder, roomCoat, front].map(p => setRoom(p, p.dataset.room)));

/* ---------- the roller ----------
   The coat (painted wall plus white words) is cut to the strokes painted so far. The roller goes up the
   first strip, down the next, and so on. Same strokes every time, so it is tidy and can be tested. */
const noise = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
function strokes() {
  const W = hero.clientWidth, H = hero.clientHeight, tall = tallMq.matches, n = tall ? 4 : W < 1100 ? 6 : 8, w = W / n;
  // where the skirting board starts, in hero pixels: the pictures are fitted to cover and sit at the bottom
  const [iw, ih, skirt] = tall ? [1000, 1500, 0.868] : [1920, 1080, 0.817], scale = Math.max(W / iw, H / ih);
  return { W, H, n, w, floor: H - ih * scale * (1 - skirt) };
}
function cut(g, progress) { // progress 0..1 over the whole wall
  const at = progress * g.n, parts = []; let head = null;
  for (let i = 0; i < g.n; i++) {
    const t = Math.min(1, Math.max(0, at - i)); if (!t) break;
    const up = i % 2 === 0, e = ease(t), l = i * g.w - (i ? 5 : 2), r = (i + 1) * g.w + 4;
    const y = up ? g.floor * (1 - e) : g.floor * e, y0 = t === 1 ? -2 : up ? y : -2, y1 = t === 1 ? g.H + 2 : up ? g.H + 2 : y;
    const steps = 40, pt = [];
    for (let k = 0; k <= steps; k++) pt.push(`${(l - noise(i, k >> 2) * 5 - noise(i, k) * 1.5).toFixed(1)} ${(y0 + (y1 - y0) * k / steps).toFixed(1)}`);
    for (let k = steps; k >= 0; k--) pt.push(`${(r + noise(i + 9, k >> 2) * 5 + noise(i + 9, k) * 2).toFixed(1)} ${(y0 + (y1 - y0) * k / steps).toFixed(1)}`);
    parts.push("M" + pt.join("L") + "Z"); head = { x: (l + r) / 2, y, t, i, up };
  }
  return { path: parts.join(""), head };
}
let run = 0;
function paint(ms) {
  const me = ++run;
  return new Promise(done => {
    if (calm.matches) { coat.style.clipPath = "none"; root.classList.remove("hero-hold"); return done(); }
    let g = strokes(), t0 = null; const onSize = () => { g = strokes(); }; addEventListener("resize", onSize);
    hero.classList.add("painting");
    const frame = now => {
      if (me !== run) { removeEventListener("resize", onSize); return done(); }
      t0 ??= now; const p = Math.min(1, (now - t0) / ms), { path, head } = cut(g, p);
      coat.style.clipPath = path ? `path("${path}")` : "inset(0 100% 0 0)"; root.classList.remove("hero-hold");
      if (head) { // the sleeve is 60% of the picture's width and sits 18% down it
        const size = (g.w * 1.06) / 0.6, next = Math.min(1, Math.max(0, (head.t - 0.86) / 0.14)), x = head.x + (head.i < g.n - 1 ? next * g.w * 0.35 : 0);
        roller.style.width = size + "px"; roller.style.transform = `translate3d(${(x - size / 2).toFixed(1)}px, ${(head.y - size * 0.18).toFixed(1)}px, 0) rotate(${(Math.sin(p * g.n * Math.PI) * 2.2).toFixed(2)}deg)`;
      }
      if (p < 1) return requestAnimationFrame(frame);
      coat.style.clipPath = "none"; hero.classList.remove("painting"); removeEventListener("resize", onSize); done();
    };
    requestAnimationFrame(frame);
  });
}

/* ---------- picking a colour repaints the whole site ---------- */
let colour = colourById(new URLSearchParams(location.search).get("colour") || "").id;
const scenes = $$("img[data-scene]");
function words(c) { root.style.setProperty("--paint", c.hex); root.style.setProperty("--glow", c.glow); $$(".chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.colour === c.id)); $("#q-colour").value = c.name; message(); }
async function repaintScene(img) {
  const want = `/img/scene/${img.dataset.scene}-${colour}.webp`; if (img.dataset.now === want || (!img.dataset.now && img.getAttribute("src") === want)) return;
  img.dataset.now = want; const fresh = new Image(); fresh.alt = ""; fresh.src = want; await fresh.decode().catch(() => {});
  if (img.dataset.now !== want) return; // a newer colour was picked while this one loaded
  if (!calm.matches) { img.after(fresh); await fresh.animate({ clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"] }, { duration: 520, easing: "cubic-bezier(.4,0,.2,1)" }).finished; }
  img.src = want; await img.decode().catch(() => {}); fresh.remove();
}
const near = new IntersectionObserver(es => es.forEach(e => { e.target.dataset.near = e.isIntersecting ? "1" : ""; if (e.isIntersecting) repaintScene(e.target); }), { rootMargin: "300px" });
scenes.forEach(i => near.observe(i));
async function pick(id) {
  if (id === colour && !root.classList.contains("hero-hold")) return; const before = roomCoat.dataset.room; colour = id; const c = colourById(id); words(c);
  const me = ++run, rollerImg = new Image(); rollerImg.src = `/img/roller/${id}.webp`;
  await Promise.all([setRoom(roomUnder, before), rollerImg.decode().catch(() => {})]); if (me !== run) return;
  under.classList.add("on-colour"); coat.style.clipPath = "inset(0 100% 0 0)"; roller.src = rollerImg.src;
  await setRoom(roomCoat, id); if (me !== run) return;
  scenes.filter(i => i.dataset.near).forEach(repaintScene); await paint(tallMq.matches ? 4300 : 4700); // slow enough to watch the whole wall change (Josh: 3 seconds slower)
}
$$(".chip").forEach(b => {
  b.addEventListener("click", () => pick(b.dataset.colour));
  const warm = () => { new Image().src = `/img/room/${tallMq.matches ? "tall" : "wide"}-${b.dataset.colour}${night()}.webp`; new Image().src = `/img/roller/${b.dataset.colour}.webp`; };
  b.addEventListener("pointerenter", warm, { once: true });
});

/* ---------- first visit: plays every time, but only once the page has loaded and is being looked at ---------- */
async function opening() {
  if (colour !== CONFIG.colours[0].id) { words(colourById(colour)); roomCoat.dataset.room = colour; roller.src = `/img/roller/${colour}.webp`; await nightReady(); } else if (night()) await nightReady();
  if (!root.classList.contains("hero-hold")) return;
  if (document.readyState !== "complete") await new Promise(r => { addEventListener("load", r, { once: true }); setTimeout(r, 2500); });
  await Promise.race([Promise.all([roomUnder, roomCoat, front].map(p => $("img", p).decode().catch(() => {}))), new Promise(r => setTimeout(r, 2500))]);
  if (document.visibilityState !== "visible") await new Promise(r => document.addEventListener("visibilitychange", function f() { if (document.visibilityState === "visible") { document.removeEventListener("visibilitychange", f); r(); } }));
  await new Promise(r => setTimeout(r, 450));
  if (run === 0) await paint(tallMq.matches ? 2100 : 2700);
}

/* ---------- light and dark ---------- */
$(".theme").addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark"; if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
  try { localStorage.setItem(CONFIG.business.themeKey, dark ? "dark" : "light"); } catch {}
  nightReady();
});

/* ---------- quote builder ---------- */
let paintLine = "";
const val = id => $("#q-" + id).value;
function message() { const t = buildQuoteMessage({ job: val("job"), size: val("size"), colour: val("colour"), suburb: val("suburb"), timing: val("timing"), name: val("name"), paint: paintLine }); $("#q-preview").textContent = t; return t; }
$("#qform").addEventListener("input", message);
$$("a[data-job]").forEach(a => a.addEventListener("click", () => { $("#q-job").value = a.dataset.job; message(); }));

/* ---------- nothing on a sample reaches anybody by accident ---------- */
const box = $("#sample"), SAY = {
  send: ["This is where WhatsApp opens.", "On a real website, this button opens the business's WhatsApp with that message typed and ready to send. Paintlark is made up, so nothing was sent."],
  phone: ["This is where the phone rings.", "On a real website, one tap calls the business. Paintlark is made up, so this number goes nowhere."],
  email: ["This is where the email opens.", "On a real website, one tap starts an email to the business. Paintlark is made up, so this address goes nowhere."]
};
const say = k => { [$("#dl-title").textContent, $("#dl-text").textContent] = SAY[k]; box.showModal(); };
$("#qform").addEventListener("submit", e => { e.preventDefault(); message(); say("send"); });
$$("[data-sample]").forEach(b => b.addEventListener("click", () => say(b.dataset.sample)));

/* ---------- paint calculator ---------- */
const ids = ["length", "width", "height", "doors", "windows"];
const nice = (n, d) => (Math.round(n * 10) % 10 ? n.toFixed(1) : String(Math.round(n)));
function calc() {
  const v = { coats: 2 }; for (const id of ids) { const i = $("#p-" + id); v[id] = +i.value; $("#o-" + id).textContent = nice(v[id]) + i.dataset.unit; i.style.setProperty("--v", ((i.value - i.min) / (i.max - i.min) * 100).toFixed(1) + "%"); }
  const p = paintFor(v), say = [p.five && `${p.five} x 5 litre`, p.one && `${p.one} x 1 litre`].filter(Boolean).join(" and ") || "No paint";
  $("#p-litres").textContent = p.litres.toFixed(1);
  const t = $("#p-tins"), want = [...Array(p.five).fill("tin"), ...Array(p.one).fill("tin one")];
  while (t.children.length > want.length) t.lastChild.remove();
  want.forEach((c, i) => { let s = t.children[i]; if (s && s.className !== c) { s.remove(); s = null; } if (!s) { s = document.createElement("span"); s.className = c; s.textContent = c === "tin" ? "5 L" : "1 L"; t.insertBefore(s, t.children[i] || null); } });
  $("#p-words").innerHTML = `<b>${say}</b> covers ${Math.round(p.area)} square metres of wall with two coats.`;
  return `about ${p.litres.toFixed(1)} litres, for a ${nice(v.length)} x ${nice(v.width)} m room`;
}
ids.forEach(id => $("#p-" + id).addEventListener("input", () => { const l = calc(); if (paintLine) { paintLine = l; message(); } }));
$("#p-use").addEventListener("click", () => { paintLine = calc(); if (!val("size")) $("#q-size").value = CONFIG.quote.rooms[0]; if (!val("job")) $("#q-job").value = CONFIG.services[0].name; message(); });

/* ---------- menu, phone bar, map ---------- */
const menu = $(".menu"); $$(".menu-panel a").forEach(a => a.addEventListener("click", () => { menu.open = false; }));
document.addEventListener("click", e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
new IntersectionObserver(([e]) => $(".dock").classList.toggle("show", !e.isIntersecting), { rootMargin: "-80px 0px 0px" }).observe(hero);
function showMap() { if ($("#map iframe")) return; const f = document.createElement("iframe"); f.title = "Map of Gqeberha"; f.src = "https://www.google.com/maps?q=Gqeberha&z=11&output=embed"; f.loading = "lazy"; $("#map").append(f); }
$("#map-show").addEventListener("click", e => { e.preventDefault(); showMap(); });

message(); calc(); opening();

// A busy phone can drop a smooth scroll. If a link to a section didn't move the page, jump there.
addEventListener("hashchange", () => { const y = scrollY; setTimeout(() => { if (scrollY === y) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" }); }, 600); });
