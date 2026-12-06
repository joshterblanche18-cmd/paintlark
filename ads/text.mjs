// The words that go with each ad. Run `node ads/text.mjs` after a change: it checks every line against
// Meta's lengths, then writes ads/AD-TEXT.md (to copy from) and ads/LOOK-AT-THE-ADS.html (to look at).
import { writeFileSync, existsSync, readdirSync } from "node:fs";

// Lengths from Meta's ads guide, read on 4 December 2026. Longer text is cut off with "See more".
const MAX = { main: 125, reels: 44, headline: 27, description: 30 };

// The offer (Josh, 5 and 6 December 2026): a one-page website, set up for you. R2,999 launch price, offer ends 1 January 2027, then R3,500.
// After 1 January 2027: change PRICE and ENDS in ads/studio/studio.js and the prices below, then `npm run ads` and `node ads/text.mjs`.
export const ADS = [
  { id: "1-paints-itself", name: "It paints itself", kind: "Video, 15 seconds, with a woman's voice", use: "Start with this one. It shows what people buy.",
    main: "This website repaints itself when you tap a colour. We build one-page websites like it for R2,999, set up for you.",
    reels: "A website that paints itself. R2,999.", headline: "One-page website, R2,999", description: "Set up for you. No monthly fee" },
  { id: "2-quote-writes-itself", name: "The quote writes itself", kind: "Video, 15 seconds, with a woman's voice", use: "For trades tired of \"Hi, how much?\" messages.",
    main: "Your customers tap a few answers and the WhatsApp message writes itself. One-page websites, set up for you, for R2,999.",
    reels: "Quote requests that write themselves.", headline: "Get the details first", description: "One-page website, R2,999" },
  { id: "3-fresh-coat", name: "A fresh coat", kind: "Picture", use: "For owners who already have an old website.",
    main: "Is your old website starting to peel? We'll build you a fresh one-page website and set it up, for R2,999.",
    reels: "Old website peeling? New one: R2,999.", headline: "Give it a fresh coat", description: "One-page website, R2,999" },
  { id: "4-on-their-phone", name: "On their phones", kind: "Picture", use: "The plain one. Good for people who don't have a website yet.",
    main: "Your customers look you up on their phones. We build one-page websites for phones first, set up for you, for R2,999.",
    reels: "Websites made for phones. R2,999.", headline: "Made for phones first", description: "Set up for you. No monthly fee" },
  { id: "5-local", name: "Local", kind: "Picture", use: "ONLY for an ad set shown around Port Elizabeth. Switch it off anywhere else.",
    main: "I'm Josh, half of Tarnfield, and I live in PE. One-page websites for local businesses, set up for you, for R2,999.",
    reels: "Need a website in PE? R2,999.", headline: "Your local website people", description: "Based in Port Elizabeth" },
  { id: "6-big-roller", name: "The big pink roller", kind: "Video, 14 seconds", use: "The most eye-catching one. Good for people who don't have a website yet.",
    main: "Bakery, gym, salon or something else: we build one-page websites for South African businesses. R2,999, set up for you.",
    reels: "Bakeries. Gyms. Salons. Yours next?", headline: "Your one-page website", description: "R2,999 launch price" },
  { id: "7-peel-off", name: "Peel off the old website", kind: "Video, 15 seconds", use: "For owners whose website is old or broken.",
    main: "Website stuck in 2009? We scrape it off and build you a fresh one-page website, set up for you, for R2,999.",
    reels: "Website stuck in 2009? Start fresh.", headline: "Start fresh for R2,999", description: "Set up for you. No monthly fee" },
  { id: "8-the-whole-story", name: "The whole story (30 seconds)", kind: "Video, 32 seconds, with a woman's voice", use: "Videos 1, 2 and 6 joined, with one voice: what the site does, who Tarnfield is, the price. The longer ad, next to the short ones.",
    main: "Tap a colour and this website repaints itself. We're Tarnfield: one-page websites for SA businesses, R2,999, set up for you.",
    reels: "Meet Paintlark. Then meet Tarnfield.", headline: "One-page website, R2,999", description: "Offer ends 1 January 2027" }
];

const bad = ADS.flatMap(a => Object.entries(MAX).filter(([k, m]) => a[k].length > m).map(([k, m]) => `${a.id} ${k}: ${a[k].length} of ${m}`));
if (bad.length) { console.error("Too long:\n" + bad.join("\n")); process.exit(1); }

const FIRST = "Hi Tarnfield! I saw your ad. I'd like a one-page website for my business.";
const files = id => existsSync("ads/final") ? readdirSync("ads/final").filter(f => f.startsWith(id)).sort() : [];
const md = `# The words for each ad

**The offer:** a one-page website, set up for you. **R2,999 launch price. Offer ends 1 January 2027, then R3,500. No monthly fees.** Every picture and video says the end date, so the price is honest. Before the ads run after 1 January, change the price and remake them.

**Videos 1 and 2** have a calm woman's voice: Kokoro, a free voice engine whose licence (Apache 2.0) allows paid ads. The words are on screen too, so they work with the sound off.

Nothing has been published. Josh decides when.

Copy these into Ads Manager. Every line fits Meta's suggested length, so nothing should be cut off.

**Button:** "Send WhatsApp message" when clicks go to WhatsApp. "Learn more" when clicks go to the website.

**First message for WhatsApp** (it's typed in already when somebody taps the ad):
> ${FIRST}


${ADS.map(a => `## ${a.id[0]}. ${a.name}
${a.kind}. ${a.use}

| | |
|---|---|
| Main text | ${a.main} |
| Main text for Reels (short) | ${a.reels} |
| Headline | ${a.headline} |
| Description | ${a.description} |
| Files | ${files(a.id).map(f => "`final/" + f + "`").join("<br>")} |
`).join("\n")}
Which file goes where: **feed-4x5** for Facebook and Instagram feeds, **story-reel-9x16** for Stories and Reels, **square-1x1** for any spot that asks for a square.
`;
writeFileSync("ads/AD-TEXT.md", md);

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const media = f => f.endsWith(".mp4") ? `<video src="final/${f}" controls loop playsinline preload="metadata"></video>` : `<img src="final/${f}" alt="">`;
writeFileSync("ads/LOOK-AT-THE-ADS.html", `<!doctype html><html lang="en-ZA"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Tarnfield ads</title>
<style>body{margin:0;background:#fff;color:#111;font:17px/1.5 system-ui,sans-serif}main{max-width:1180px;margin:auto;padding:40px 20px 80px}h1{font-size:40px;line-height:1.1;margin:0 0 8px}h2{font-size:27px;margin:64px 0 2px}p{margin:0 0 16px;max-width:65ch}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:24px;align-items:start}.card{border:1px solid #ddd;border-radius:14px;overflow:hidden}.card p{padding:14px 16px 12px;margin:0;font-size:15px}.card img,.card video{width:100%;display:block}.foot{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#f3f3f3;padding:12px 16px}.foot b{display:block;font-size:17px;line-height:1.25}.foot small{color:#555}.btn{flex:none;border:1px solid #bbb;border-radius:8px;padding:7px 11px;font-weight:600;font-size:14px}figcaption{font-size:15px;color:#555;margin-top:8px}figure{margin:0}figure img,figure video{width:100%;border-radius:14px;display:block;border:1px solid #ddd}</style>
<main><h1>The Tarnfield ads</h1><p>The first box shows roughly how each ad looks in a Facebook feed, with its words. Next to it are the other shapes. Nothing here has been published. Every ad sells one-page websites, set up for you: R2,999 launch price, offer ends 1 January 2027, then R3,500. Videos 1 and 2 have a calm woman's voice.</p>
${ADS.map(a => { const f = files(a.id), feed = f.find(x => x.includes("feed")); return `<h2>${a.id[0]}. ${esc(a.name)}</h2><p>${esc(a.kind)}. ${esc(a.use)}</p><div class="row">${feed ? `<div class="card"><p>${esc(a.main)}</p>${media(feed)}<div class="foot"><span><b>${esc(a.headline)}</b><small>${esc(a.description)}</small></span><span class="btn">WhatsApp</span></div></div>` : ""}${f.filter(x => x !== feed).map(x => `<figure>${media(x)}<figcaption>${x.includes("story") ? "Stories and Reels: " + esc(a.reels) : "Square"}</figcaption></figure>`).join("")}</div>`; }).join("\n")}
</main></html>\n`);
console.log("All text fits. Wrote ads/AD-TEXT.md and ads/LOOK-AT-THE-ADS.html");
