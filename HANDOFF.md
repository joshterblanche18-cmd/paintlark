# HANDOFF: Paintlark sample website and the Tarnfield ads

Single source of truth. Written for a reader with no memory of earlier chats. No secrets here.

Last updated: 5 December 2026 (session 1).

## a. What this is
Josh runs Tarnfield (tarnfieldstudio.com), a two-person web design studio (Josh and Cam). He wants to advertise it on Facebook and Instagram without using any real business's name. So this folder holds:
1. **A sample website** for **Paintlark**, a made-up painting company in Gqeberha (Port Elizabeth).
2. **Five ads** for Tarnfield, made from that site, with their words and a setup guide.

**State: finished and waiting for Josh.** Nothing has been published on Facebook or Instagram, no ad account was opened and no money was spent.

- Site preview: https://preview.paintlark.pages.dev (hidden from Google). Add `?colour=algoa` (or fynbos, protea, karoo, kingfisher) to open it in another colour.
- Look at the ads: open `ads/LOOK-AT-THE-ADS.html` in a browser.
- Words to copy: `ads/AD-TEXT.md`. How to run them: `ads/SETUP-GUIDE.md`.

## b. Josh's choices, still open
| Choice | My suggestion |
|---|---|
| Where a tap goes | WhatsApp |
| Area | Gqeberha and 40 km around it |
| Budget | R100 a day for 14 days, about R1 610 with VAT |
| Price in the ads | None now. The normal price is R12 000 |
| Is there a Facebook Page or ad account for Tarnfield? | Not known. None is linked on tarnfieldstudio.com. An ad can't run without a Page |
| WhatsApp Business on 078 984 7818? | Not known. It's needed for WhatsApp ads |

Chosen while building (Josh can change any of it): the trade (painting), the name, the look and the ad angles.

## c. Rules that must stay true
- Nobody else's name, logo, photos or reviews. Bennett, Kay's and Ferrez stay out (a test checks this).
- No invented reviews, stars, years in business or customer results. The review boxes on the site are empty and say what goes there.
- The site says "Sample design by Tarnfield. Paintlark isn't a real business." at the top and bottom. Every ad says it too, all the way through until the last card, which shows only Tarnfield. Never crop that line off.
- The phone number (041 000 0000) can't ring anybody and the email ends in .example. The only real contact on the site is Josh's WhatsApp, for people who want a site like it.
- No Claude or AI credit in commits, files or pages. Scan before every upload. Never open `.env` files.
- Ad 5 ("Need a website in PE?") is only for an ad set shown around Port Elizabeth.
- Publishing ads, spending money and payment details are Josh's.

**The name:** web searches for "Paintlark" and "Paint Lark" found no business, and paintlark.com and paintlark.co.za weren't in use (4 December 2026). The CIPC company register wasn't checked.

## d. How the site works
One page of plain HTML, CSS and JavaScript. **Wow moment:** a roller paints the wall when the page opens, and the headline flips from black to white behind it. Six colour chips repaint the wall, then the buttons, the pictures and the quote. At night mode the lamp goes on. It waits for a visible tab, is skipped on a link to a section, and is still with reduced motion. Also: a paint calculator, and a quote form that writes its own WhatsApp message (in the sample it only shows what would happen).

All pictures are our own 3D renders. There are no stock photos and nobody else's work.

- `site/js/config.js`: every fact, colour and service. `src/site.css`: styles. `scripts/build.mjs`: the page. Then `npm run build`.
- `site/js/site.js`: the roller, colours, calculator and quote.
- `render/`: the 3D scenes. `render/out/` (the big originals, about an hour of rendering) isn't in git, but the finished pictures in `site/img/` are.
- `ads/studio/`: one page that draws every ad with the real site running inside. `ads/make.mjs` takes the pictures and films it. `ads/sound.mjs` makes the sound from scratch, so there is no music licence to worry about. `ads/text.mjs` holds the words and checks their lengths.

| Command | What it does |
|---|---|
| `npm run serve` | the site at http://localhost:4694 |
| `npx playwright test` | all tests: phone and laptop, JavaScript on and off |
| `npm run build` | writes `site/index.html` |
| `npm run render`, then `npm run images`, then `npm run brand` | 3D renders (uses installed Edge and the graphics card), site pictures, share picture |
| `npm run ads` | all ad files into `ads/final/`. `node ads/make.mjs 3- feed` makes one; `at=1,4` gives check frames in `ads/check/` |
| `node ads/text.mjs` | checks the ad words, then writes `AD-TEXT.md` and `LOOK-AT-THE-ADS.html` |
| `npm run deploy:preview` | scan, build, upload to the preview |

After a change to the site, run `npm run ads` again so the ads match it.

## e. Deployment
Cloudflare Pages project `paintlark` on Josh's account, `preview` branch only. noindex header and tag, robots.txt blocks all, never cached. There may be only one `/*` block in `_headers`: a second one replaces the first on Cloudflare.

## f. Next
1. Josh looks at the ads and listens to the two videos. The sound was measured, but nobody has listened to it.
2. Josh answers the open choices in section b.
3. Josh follows `ads/SETUP-GUIDE.md`. Look at Meta's own preview of every placement before publishing.
4. After 14 days: fill in the numbers from the guide and decide.

## g. Verification record
| Date | Check | Result |
|---|---|---|
| 5 Dec 2026 | `npx playwright test` on this computer | 86 passed, 30 skipped (checks that only apply with JavaScript on, or only on phones) |
| 5 Dec 2026 | The same tests on the live preview (`BASE_URL=https://preview.paintlark.pages.dev`) | 86 passed, 30 skipped |
| 5 Dec 2026 | Preview opened signed out | 200, noindex header and tag, robots blocks all, unknown page gives 404, share picture 68 KB, security headers present |
| 5 Dec 2026 | Secrets scan, before each upload | nothing found |
| 5 Dec 2026 | Looked at by eye | opening on phone and laptop, all night-mode screens, tablet, 360 px phone, 1920 px screen |
| 5 Dec 2026 | Ad files (`ffprobe`, `sharp`) | feed 1440 x 1800, story and reel 1440 x 2560, square 1440 x 1440; videos 13.6 s and 12.6 s, H.264, 30 fps, stereo AAC, no edit lists, about -17 LUFS |
| 5 Dec 2026 | Ad words (`node ads/text.mjs`) | all within Meta's lengths |

Not done: listening to the sound, Meta's own preview of the ads (that needs the ad account), a check on a real phone, and the CIPC name check.
