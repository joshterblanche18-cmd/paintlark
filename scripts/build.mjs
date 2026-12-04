// Writes site/index.html from site/js/config.js and src/site.css, so facts live in one place.
//   npm run build             write the page
//   npm run build -- --check  exit 1 if the page on disk is out of date (a test runs this)
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("../", import.meta.url), read = p => readFileSync(new URL(p, root), "utf8");
const { CONFIG: K, buildQuoteMessage, paintFor } = await import(new URL("site/js/config.js", root));
const S = K.studio, C = K.contact, first = K.colours[0];
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const askUrl = `https://wa.me/${S.wa}?text=${encodeURIComponent(S.ask)}`;
const css = read("src/site.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s{2,}/g, " ");

// The lark: five plain shapes, so it stays sharp at any size and takes the paint colour.
const LARK = '<path d="M0 17 16 23 12 33z"/><path d="M8 24h44a22 22 0 0 1-44 0z"/><circle cx="46" cy="18" r="13"/><path d="M57 11 71 17 58 24z"/><path d="M12 27h26a13 13 0 0 1-26 0z" fill="#fff" fill-opacity=".34"/><circle cx="49" cy="15.5" r="2.7" fill="#fff"/>';
const lark = '<svg viewBox="0 0 71 47" fill="currentColor" aria-hidden="true">' + LARK + "</svg>";
const ic = (d, cls = "") => `<svg${cls && ` class="${cls}"`} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  chat: ic('<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.500z"/><path d="M8.500 10h7M8.500 13.500h4.500"/>'),
  phone: ic('<path d="M22 16.900v3a2 2 0 0 1-2.200 2A19.800 19.800 0 0 1 2.100 4.200 2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.1.900.4 1.800.7 2.700a2 2 0 0 1-.5 2.100L8 9.800a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.5c.9.300 1.800.6 2.700.7a2 2 0 0 1 1.900 2.200Z"/>'),
  menu: ic('<path d="M3 7h18M3 12h18M3 17h18"/>'), moon: ic('<path d="M21 12.800A9 9 0 1 1 11.200 3a7 7 0 0 0 9.800 9.800Z"/>', "moon"),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>', "sun")
};
const starRow = '<svg viewBox="0 0 132 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + [0, 1, 2, 3, 4].map(i => `<path transform="translate(${i * 27})" d="m12 2.500 2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z"/>`).join("") + "</svg>";

const TALL = "(max-width: 700px), (max-aspect-ratio: 1/1)";
const room = (c, attrs = "") => `<picture data-room="${c}"><source media="${TALL}" srcset="/img/room/tall-${c}.webp"><img src="/img/room/wide-${c}.webp" srcset="/img/room/wide-${c}-1200.webp 1200w, /img/room/wide-${c}.webp 1920w" sizes="100vw" alt=""${attrs}></picture>`;
const LEDE = `We paint homes and shops in ${K.business.city}, inside and out. Try a colour on this wall, then get a quote on WhatsApp.`;
const words = (h, id = "") => `<${h}${id} class="hero-title">Go on.<br>Pick a colour.</${h}>
        <p class="lede">${LEDE}</p>`;
const slider = (id, label, min, max, step, val, unit) => `<label>${label}<output id="o-${id}">${val}${unit}</output><input type="range" id="p-${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}" style="--v:${((val - min) / (max - min) * 100).toFixed(1)}%"></label>`;
const start = { length: 5, width: 4, height: 2.6, doors: 1, windows: 2, coats: 2 }, P = paintFor(start);
const tins = p => '<span class="tin">5 L</span>'.repeat(p.five) + '<span class="tin one">1 L</span>'.repeat(p.one);
const opts = a => a.map(o => `<option>${esc(o)}</option>`).join("");
const desc = `${K.business.name} is a sample website design by ${S.name}: a made-up painting company whose whole website repaints itself when you pick a colour.`;

const page = `<!doctype html>
<html lang="en-ZA" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${K.business.name} painters: a sample website by ${S.name}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#111111">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Pick a colour. Watch the website paint itself.">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${K.business.siteUrl}/">
<meta property="og:image" content="${K.business.siteUrl}/og-image.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/gabarito-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/instrument-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}.hero-hold .coat{clip-path:inset(0 100% 0 0)}</style>
<script>
// Before first paint: JavaScript is on, use the saved light or dark choice, and cover the painted wall
// (hero-hold) so the roller can paint it. Arriving at a section (/#quote) skips that.
(function (r) {
  r.classList.replace("no-js", "js");
  try { if (localStorage.getItem("${K.business.themeKey}") === "dark") r.dataset.theme = "dark"; } catch (e) {}
  if (location.hash.length < 2 && !matchMedia("(prefers-reduced-motion: reduce)").matches) r.classList.add("hero-hold");
})(document.documentElement);
</script>
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<aside class="sample" aria-label="About this sample"><div class="wrap"><p>Sample design by ${S.name}. ${K.business.name} isn't a real business.</p><a href="${esc(askUrl)}" target="_blank" rel="noopener">Want one like it?</a></div></aside>

<header class="bar"><div class="wrap">
  <a class="logo" href="#top" aria-label="${K.business.name}, back to the top">${lark}<span>paintlark</span></a>
  <nav aria-label="Main">${K.nav.filter(([, h]) => h !== "#quote").map(([n, h]) => `<a href="${h}">${n}</a>`).join("")}</nav>
  <button class="icon theme" type="button" aria-label="Switch between light and dark">${I.moon}${I.sun}</button>
  <a class="btn btn-paint" href="#quote">Get a quote</a>
  <details class="menu"><summary class="icon" aria-label="Menu">${I.menu}</summary><div class="menu-panel">${K.nav.map(([n, h]) => `<a href="${h}">${n}</a>`).join("")}</div></details>
</div></header>

<main id="main">
  <section class="hero" id="top" aria-labelledby="hero-title">
    <div class="layer under" aria-hidden="true">${room("bare")}
      <div class="copy">${words("p")}</div></div>
    <div class="layer coat">${room(first.id, ' fetchpriority="high"')}
      <div class="copy">${words("h1", ' id="hero-title"')}</div></div>
    <img class="roller" src="/img/roller/${first.id}.webp" width="480" height="480" alt="">
    <picture class="front" data-room="front"><source media="${TALL}" srcset="/img/room/tall-front.webp"><img src="/img/room/wide-front.webp" alt=""></picture>
    <div class="copy ui">
      <div class="ghost" aria-hidden="true">${words("p")}</div>
      <div class="hero-cta"><a class="btn" href="#quote">${I.chat}Get a quote</a><a class="btn btn-white" href="#services">What we paint</a></div>
      <div class="chips" role="group" aria-labelledby="chips-title"><p id="chips-title">Tap a colour</p>
        <ul>${K.colours.map((c, i) => { const [a, b] = c.name.split(" "); return `<li><button class="chip" type="button" data-colour="${c.id}" aria-pressed="${i === 0}" aria-label="${c.name}" style="--c:${c.hex}"><i></i><span>${a}<em> ${b}</em></span></button></li>`; }).join("")}</ul></div>
    </div>
  </section>

  <div class="promises"><ul class="wrap">${K.promises.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>

  <section class="block" id="services" aria-labelledby="sv-title"><div class="wrap">
    <h2 id="sv-title">If it stands still, we'll paint it.</h2>
    <p class="intro">Six kinds of work. Pick another colour at the top and these change with it.</p>
    <div class="cards">${K.services.map(s => `
      <article class="card" id="sv-${s.id}"><div class="shot"><img src="/img/scene/${s.id}-${first.id}.webp" data-scene="${s.id}" width="800" height="600" loading="lazy" decoding="async" alt="${esc(s.alt)}"></div>
        <h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><a href="#quote" data-job="${esc(s.name)}">Get a quote for this<span class="sr">: ${esc(s.name)}</span></a></article>`).join("")}
    </div></div></section>

  <section class="block paint" id="paint" aria-labelledby="pt-title"><div class="wrap">
    <div><h2 id="pt-title">How much paint does your room need?</h2>
      <p class="intro">Slide to the size of your room. We'll work out the litres.</p>
      <div class="sliders">
        ${slider("length", "Length", 1.5, 12, 0.5, start.length, " m")}
        ${slider("width", "Width", 1.5, 12, 0.5, start.width, " m")}
        ${slider("height", "Wall height", 2.2, 4, 0.1, start.height, " m")}
        <div class="pair">${slider("doors", "Doors", 0, 5, 1, start.doors, "")}${slider("windows", "Windows", 0, 6, 1, start.windows, "")}</div>
      </div></div>
    <div class="answer">
      <p class="big"><span id="p-litres">${P.litres.toFixed(1)}</span><small>litres</small></p>
      <div class="tins" id="p-tins" aria-hidden="true">${tins(P)}</div>
      <p id="p-words" aria-live="polite"><b>${P.five} x 5 litre${P.one ? ` and ${P.one} x 1 litre` : ""}</b> covers ${P.area.toFixed(0)} square metres of wall with two coats.</p>
      <p class="fine">Worked out at 8 square metres a litre. Rough walls drink more.</p>
      <a class="btn" href="#quote" id="p-use">Put this in my quote</a>
    </div></div></section>

  <section class="block quote" id="quote" aria-labelledby="qt-title"><div class="wrap">
    <div><h2 id="qt-title">Your quote, already typed.</h2>
      <p class="intro">Answer what you can. The WhatsApp message writes itself, and you just press send.</p>
      <form class="qform" id="qform" action="https://wa.me/${S.wa}" method="get">
        <noscript class="full"><p>This is a sample, so the button below opens ${S.name}'s WhatsApp.</p><input type="hidden" name="text" value="${esc(S.ask)}"></noscript>
        <label class="full">What needs painting?<select id="q-job"><option value="">Choose one</option>${opts(K.services.map(s => s.name))}<option>Something else</option></select></label>
        <label>How big is it?<select id="q-size"><option value="">Choose one</option>${opts(K.quote.rooms)}</select></label>
        <label>Colour<select id="q-colour">${opts(K.colours.map(c => c.name))}<option>Help me choose</option></select></label>
        <label>Your suburb<input id="q-suburb" autocomplete="off" placeholder="Walmer" maxlength="60"></label>
        <label>When?<select id="q-timing"><option value="">Choose one</option>${opts(K.quote.timing)}</select></label>
        <label class="full">Your name<input id="q-name" autocomplete="off" placeholder="Thandi" maxlength="60"></label>
        <button class="btn btn-paint full" type="submit">${I.chat}Send on WhatsApp</button>
      </form></div>
    <div class="phone" role="group" aria-label="Your WhatsApp message"><header>${lark}<span>${K.business.name}</span></header>
      <div class="chat"><p class="bubble" id="q-preview">${esc(buildQuoteMessage({ colour: first.name }))}</p></div></div>
  </div></section>

  <section class="block" id="reviews" aria-labelledby="rv-title"><div class="wrap">
    <h2 id="rv-title">Your reviews go here.</h2>
    <p class="intro">${K.business.name} is made up, so it has no customers to quote. On your website, this is where your own Google reviews go, word for word.</p>
    <div class="slots"><div class="slot">${starRow}<b>Your Google score</b><p>The real number, linked to your Google profile.</p></div><div class="slot">${starRow}<b>A real customer</b><p>Their words, their stars, their name.</p></div><div class="slot">${starRow}<b>And a few more</b><p>With a button to read the rest on Google.</p></div></div>
  </div></section>

  <section class="block" id="contact" aria-labelledby="ct-title"><div class="wrap">
    <h2 id="ct-title">We come to you.</h2>
    <div class="contact-grid"><dl class="facts">
      <dt>Phone</dt><dd><button type="button" data-sample="phone">${C.phoneDisplay}</button></dd>
      <dt>Email</dt><dd><button type="button" class="mail" data-sample="email">${C.email}</button></dd>
      <dt>Open</dt>${C.hours.map(([d, h]) => `<dd>${d}, ${h}</dd>`).join("")}
      <dt>Where we paint</dt><dd><ul class="areas">${C.areas.map(a => `<li>${a}</li>`).join("")}</ul></dd></dl>
      <div class="map" id="map"><div><p>${K.business.city} and the suburbs around it</p><a class="btn" id="map-show" href="https://www.google.com/maps/search/?api=1&amp;query=Gqeberha" target="_blank" rel="noopener">Show the map</a></div></div></div>
  </div></section>
</main>

<footer class="foot"><div class="wrap">
  <a class="logo" href="#top" aria-label="${K.business.name}, back to the top">${lark}<span>paintlark</span></a>
  <div><p class="made">Sample design by <a href="${S.url}">${S.name}</a>. <a href="${esc(askUrl)}" target="_blank" rel="noopener">Ask for a website like this one</a>.</p>
  <p>${K.business.name} isn't a real business. The name, phone number and email are made up, and the pictures are computer drawings, not photos of real jobs.</p></div>
</div></footer>

<div class="dock"><button class="btn btn-line" type="button" data-sample="phone">${I.phone}Call</button><a class="btn btn-paint" href="#quote">${I.chat}Get a quote</a></div>

<dialog id="sample" aria-labelledby="dl-title"><h2 id="dl-title"></h2><p id="dl-text"></p>
  <a class="btn btn-paint" href="${esc(askUrl)}" target="_blank" rel="noopener">${I.chat}Ask for a site like this</a>
  <form method="dialog"><button class="btn btn-line">Back to the sample</button></form></dialog>
<script type="module" src="/js/site.js"></script>
</body>
</html>
`;

if (/[–—]/.test(page)) throw new Error("There is an em or en dash in the page");
const file = new URL("site/index.html", root);
if (process.argv.includes("--check")) { if (readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== page) { console.error("site/index.html is out of date: run npm run build"); process.exit(1); } }
else {
  writeFileSync(file, page);
  const icon = LARK.replace('fill="#fff" fill-opacity=".34"', `fill="${first.hex}" fill-opacity=".3"`).replace('r="2.7" fill="#fff"', `r="2.7" fill="${first.hex}"`);
  writeFileSync(new URL("site/favicon.svg", root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${first.hex}"/><g transform="translate(6.5 15) scale(.72)" fill="#fff">${icon}</g></svg>\n`);
  console.log("site/index.html", Math.round(page.length / 1024) + " KB");
}
