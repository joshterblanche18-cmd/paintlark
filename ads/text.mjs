// The words that go with each ad. Run `node ads/text.mjs` after a change: it checks every line against
// Meta's lengths, then writes ads/AD-TEXT.md (to copy from) and ads/LOOK-AT-THE-ADS.html (to look at).
import { writeFileSync, existsSync, readdirSync } from "node:fs";

// Lengths from Meta's ads guide, read on 4 December 2026. Longer text is cut off with "See more".
const MAX = { main: 125, reels: 44, headline: 27, description: 30 };

export const ADS = [
  { id: "1-paints-itself", name: "It paints itself", kind: "Video, 14 seconds", use: "Start with this one. It stops the scroll.",
    main: "Tap a colour and this whole website repaints itself. We design websites like this for local businesses.",
    reels: "A website that paints itself. Want one?", headline: "Websites people remember", description: "By a two-person studio" },
  { id: "2-quote-writes-itself", name: "The quote writes itself", kind: "Video, 13 seconds", use: "For trades who are tired of one-line messages.",
    main: "\"Hi, how much?\" doesn't tell you much. Our websites ask the right questions, so the message you get has the details.",
    reels: "Better quote requests, from your website.", headline: "Get the details first", description: "Quote requests on WhatsApp" },
  { id: "3-fresh-coat", name: "A fresh coat", kind: "Picture", use: "For owners who already have an old website.",
    main: "Is your old website starting to peel? Send us the link and let's talk about a new one.",
    reels: "Is your old website starting to peel?", headline: "Give it a fresh coat", description: "A new look for an old website" },
  { id: "4-on-their-phone", name: "On their phones", kind: "Picture", use: "The plain one. Good for people who don't have a website yet.",
    main: "We design every website for the phone first: quick to read, easy to tap, and one tap to message you.",
    reels: "Websites made for the phone first.", headline: "Made for phones first", description: "Websites for local businesses" },
  { id: "5-local", name: "Local", kind: "Picture", use: "ONLY for an ad set shown around Port Elizabeth. Switch it off anywhere else.",
    main: "I'm Josh, half of Tarnfield. We design websites for local businesses, and I live in PE. Message me and let's talk.",
    reels: "Need a website in PE? Message Josh.", headline: "Your local website people", description: "Based in Port Elizabeth" }
];

const bad = ADS.flatMap(a => Object.entries(MAX).filter(([k, m]) => a[k].length > m).map(([k, m]) => `${a.id} ${k}: ${a[k].length} of ${m}`));
if (bad.length) { console.error("Too long:\n" + bad.join("\n")); process.exit(1); }

const FIRST = "Hi! I saw your ad and I'd like to talk about a website for my business.";
const files = id => existsSync("ads/final") ? readdirSync("ads/final").filter(f => f.startsWith(id)).sort() : [];
const md = `# The words for each ad

**First version.** Made before Josh decided to sell one-page websites plus setup. The next chat does the missing research (see docs/ADS-RESEARCH.md), then reworks the ads and this page. Don't run these yet.

Copy these into Ads Manager. Every line fits Meta's suggested length, so nothing should be cut off.

**Button:** "Send WhatsApp message" when clicks go to WhatsApp. "Learn more" when clicks go to the website.

**First message for WhatsApp** (it's typed in already when somebody taps the ad):
> ${FIRST}

There's no price in any ad. That's your choice to make.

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
<main><h1>The Tarnfield ads</h1><p>The first box shows roughly how each ad looks in a Facebook feed, with its words. Next to it are the other shapes. Nothing here has been published. This is the first version, made before the one-page website offer. The next version will follow the new research.</p>
${ADS.map(a => { const f = files(a.id), feed = f.find(x => x.includes("feed")); return `<h2>${a.id[0]}. ${esc(a.name)}</h2><p>${esc(a.kind)}. ${esc(a.use)}</p><div class="row">${feed ? `<div class="card"><p>${esc(a.main)}</p>${media(feed)}<div class="foot"><span><b>${esc(a.headline)}</b><small>${esc(a.description)}</small></span><span class="btn">WhatsApp</span></div></div>` : ""}${f.filter(x => x !== feed).map(x => `<figure>${media(x)}<figcaption>${x.includes("story") ? "Stories and Reels: " + esc(a.reels) : "Square"}</figcaption></figure>`).join("")}</div>`; }).join("\n")}
</main></html>\n`);
console.log("All text fits. Wrote ads/AD-TEXT.md and ads/LOOK-AT-THE-ADS.html");
