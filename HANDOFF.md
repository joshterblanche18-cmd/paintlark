# HANDOFF: the Paintlark sample website, and the Tarnfield ads

Single source of truth. Written for a reader with no memory of earlier chats. No secrets here.

Last updated: 5 December 2026 (session 2, in progress).

## START HERE
- **Done in session 2:** all 73 new pictures are on the site and the live preview (floor line, door patches and tin names fixed), tests pass here and live. The colour-change roller is 3 seconds slower (Josh: so people see the whole change). The research and a price recommendation are in `docs/ADS-RESEARCH.md`. Rough versions of the two creative videos are in `ads/rough/` (not in git), with the new realistic phone.
- **Voice chosen:** Josh picked **Leah, 10% quicker** (Microsoft's South African English voice `en-ZA-LeahNeural`) on 5 December 2026. His listening samples were made with the free Edge reading voice, which Josh allowed for samples only. **It must not go in the ads.** The real clips must come from a paid Microsoft Azure Speech account (Azure's terms allow commercial use on the paid tier; our lines cost well under R1). Josh has to open that account (it needs his card). Then make one clip per line in `ads/narration.json` into `ads/voice/<id>.wav` (silence trimmed, same voice, 10% quicker), and `npm run ads` puts them on videos 1 and 2 with the music ducked under the voice. Until those files exist, the videos are made without a voice. `VOICE_DIR=ads/voice-samples/lines/trim node ads/make.mjs 1- story` makes a rough cut with the sample voice (not in git).
- **Price decided:** R2 999 launch price for the first 10 clients, then R3 500, no monthly fees (Josh: "2999 deal from 3500"). On every end card. See `docs/ADS-RESEARCH.md`.
- **Waiting on Josh:** his go-ahead on the rough videos in `ads/rough/` (not in git), and the Azure account.
- **Josh's ask, done in the roughs:** every video a little longer, with longer holds, but 15 seconds at most so Stories play it in one go.
- `ads/final/` still holds the FIRST five ads. Don't run them. `npm run ads` remakes everything, including the new videos 6 and 7.

## a. Where things stand
Josh runs Tarnfield (tarnfieldstudio.com), a two-person web design studio (Josh and Cam). He wants to advertise it on Facebook and Instagram, without using any real business's name.

| Part | State |
|---|---|
| **Sample website** for Paintlark, a made-up painting company | **Built, tested and live** at https://preview.paintlark.pages.dev, hidden from Google, with the fixed pictures |
| **Ad-making tools** (`ads/`) | **Working** |
| **First version of five ads** | Made, but from before Josh's new direction. Kept as a starting point. **Don't run them yet** |
| **Research** | Done, with a price recommendation (R4 500 once-off, Josh decides). See `docs/ADS-RESEARCH.md`. Meta's Ad Library needs a Facebook login, so it wasn't looked at |
| **Publishing** | Nothing is published, no ad account was opened, no money was spent |

## b. What Josh has asked for, for the ads
His words (5 December 2026):
> "We just look at how they work. Do research on what's a catchy Facebook ad, what gets the most impressions, and what gets the most clicks. We want to be running catchy ads for South Africans, well priced. Basically, we want to be doing one-page websites and setup. We need to start bringing money in, so this is how we're going to start doing it."

> "You need to also look at all our skills in skill web creation and whatnot, and we need to be building high-quality ads, like very high-quality ads."

So:
- **The offer:** a one-page website plus setup, for small businesses in South Africa, well priced. Paintlark is already a one-pager, so the ads show what people would be buying.
- **The aim:** paying customers soon. Clicks matter, and so does what turns a click into an enquiry.
- **The quality:** finished, professional ads, not screenshots with text on top. Smooth motion, text that reads easily on a phone, and a first second that works with the sound off. A few excellent ads are better than many average ones.
- **The skills:** read `website-creation`. Also look at `scroll-craft:scroll-craft`, `example-skills:frontend-design` and `example-skills:canvas-design`. Where a skill clashes with Josh's rules, his rules win.

### Added later the same night (Josh, in the Bennett chat). Rough versions of all of it were made in session 2 (see START HERE)
- **A narrator on two videos:** "we need to work on the videos maybe 2 with ai voice narrrator". Read as: put an AI voice on the two videos that exist. Told to Josh: a natural South African accent; samples of a few voices reading the same script FIRST; nothing goes on a video until he picks one; the words stay on screen. Check that the voice may be used in paid ads and whether Meta wants AI voices labelled. Ask before paying for a voice. First scripts (he hasn't approved or changed them):
  - Video 1: "This website paints itself. Tap a colour, and everything changes. What could yours do? We're Tarnfield. We build one-page websites for South African businesses, and we set them up for you. Message us on WhatsApp."
  - Video 2: "Your customer taps a few answers, and the WhatsApp message writes itself. You get a quote request you can actually answer. One-page websites, set up for you, by Tarnfield. Message us on WhatsApp."
- **Two extra videos, much more creative:** "Let's be out of the box. We want to be more creative: flipping through the sides, maybe, and then maybe a big pink roller painting over the entire screen, and then Tanfield pops out with the WhatsApp and whatnot." He wants to see rough versions before the finished ones. Ideas told to him:
  1. The big pink roller (his idea): website screens whip past, stop dead on one, a huge pink roller paints over the whole screen, and Tarnfield pops out of the paint with the offer and WhatsApp. "The sides" was read as different websites. They must be our own made-up designs (for example a bakery, a gym, a salon).
  2. Peeling off the old website: an ugly, made-up old site flakes like old paint, a scraper peels it off in strips, a bright new site is underneath, then Tarnfield, the offer and WhatsApp.
- **A realistic phone in every ad, pictures and videos:** "let's change the phone-looking thing on the drawings or the advertisements to a real iPhone". Told to him: a realistic iPhone-style phone (thin even edges, metal frame, pill camera cut-out, status bar, side buttons, reflections, proper shadow), without the Apple logo or the word "iPhone". The bright colours behind it stay.
- **Faults seen while checking the first ads** (not Josh's words): no offer anywhere; the last card of the videos has only the web address, so add "Message us on WhatsApp"; the phone in the tall version of video 1 is small, with a lot of empty colour below (the bottom 35% must stay free of words); the "fresh coat" headline is hard to read where the paint edge cuts through "coat".

## c. What Josh still has to decide
| Choice | What we know |
|---|---|
| **The price of the one-page offer** | Not set. R12 000 was for the Bennett site. Research what South Africans are charged, recommend a price with reasons, and let him decide before any price goes in an ad |
| Where a tap goes | Suggested: WhatsApp. The others are tarnfieldstudio.com or a Facebook form |
| Area | Suggested for a first test: Gqeberha and about 40 km around it. "South Africans" may mean he wants it wider |
| Budget | Suggested for a first test: R100 a day for 14 days, about R1 610 with VAT |
| Page and accounts | Not known whether Tarnfield has a Facebook Page, an ad account or WhatsApp Business. An ad can't run without a Page |

Chosen while building, and Josh can change any of it: the trade, the name Paintlark, the look.

## d. Next steps
1. Do the missing research in `docs/ADS-RESEARCH.md` (the list at the top). Say which findings are well supported and which are just marketing-blog opinion.
2. Recommend a price. Josh decides.
3. Make new ads around the one-page offer, using the tools in section g. Compare them at phone size with strong ads from Meta's Ad Library, criticise them harshly, and redo the weak ones.
4. Update `ads/text.mjs` (the words) and `ads/SETUP-GUIDE.md` (the plain-language guide, now a first draft).
5. Show Josh. He asked to see the site demo and the ads. Nothing goes live and no money is spent without his clear yes. Payment details are his to type in.

**What's already made,** in `ads/final/` (13 files). Open `ads/LOOK-AT-THE-ADS.html` to see them all.
| Ad | Kind | Shapes |
|---|---|---|
| 1 "This website paints itself." | video, 13.6 s | feed, story and reel |
| 2 "Your customer taps. The message writes itself." | video, 12.6 s | feed, story and reel |
| 3 "Does your website need a fresh coat?" | picture | feed, story and reel, square |
| 4 "Your customers are on their phones." | picture | feed, story and reel, square |
| 5 "Need a website in PE? Josh from Tarnfield lives here too." | picture, only for an ad set around Port Elizabeth | feed, story and reel, square |

None of them mentions a one-page website, setup or a price. Nobody has listened to the sound yet.

## e. Rules that must stay true
- Nobody else's name, logo, photos or reviews. Bennett, Kay's and Ferrez stay out (a test checks the site for this). Don't edit or commit anything in the Kay's folder.
- No invented reviews, stars, years in business or customer results. Don't let an ad suggest Paintlark is a paying client. The review boxes on the site are empty on purpose and say what goes there.
- The site says "Sample design by Tarnfield. Paintlark isn't a real business." at the top and bottom. The ads say it too. Never crop that line off.
- The phone number (041 000 0000) can't ring anybody and the email ends in .example. The only real contact on the site is Josh's WhatsApp, for people who want a site like it.
- Light mode pure white, dark mode pure black, big logo.
- No Claude or AI credit in commits, files or pages. Scan before every upload. Never open or print `.env` files.
- Use plain, simple language with Josh. Make small fixes yourself and tell him.

**The name:** web searches for "Paintlark" and "Paint Lark" found no business, and paintlark.com and paintlark.co.za weren't in use (4 December 2026). The CIPC company register wasn't checked.

## f. How the site works
One page of plain HTML, CSS and JavaScript. **Wow moment:** a roller paints the wall when the page opens, and the headline flips from black to white behind it. Six colour chips repaint the wall, then the buttons, the pictures and the quote. In dark mode the lamp goes on. It waits for a visible tab, is skipped on a link to a section, and stays still with reduced motion. Add `?colour=algoa` (or fynbos, protea, karoo, kingfisher) to open it in another colour. Also: a paint calculator, and a quote form that writes its own WhatsApp message (in the sample it only explains what would happen).

All pictures are our own 3D renders. No stock photos and nobody else's work.

- `site/js/config.js`: every fact, colour and service. `src/site.css`: styles. `scripts/build.mjs`: the page. After a change: `npm run build`. Don't edit `site/index.html` by hand.
- `site/js/site.js`: the roller, colours, calculator and quote.

## g. Tools
Run these in this folder, after `npm install`.

| Command | What it does |
|---|---|
| `npm run serve` | the site at http://localhost:4694 |
| `npx playwright test` | all tests: phone and laptop, JavaScript on and off. Put `BASE_URL=https://preview.paintlark.pages.dev` in front (in Git Bash) to test the live copy |
| `npm run deploy:preview` | scan, build, upload to the preview |
| **Pictures** | |
| `npm run render` | makes every 3D picture that's missing from `render/out/`. About 25 minutes for all. Needs the graphics card and installed Edge |
| `node render/run.mjs '^room-wide-aloe$' draft` | one quick test picture. Leave off `draft` for the real one |
| `npm run images`, `npm run build`, `npm run brand` | site pictures, page, share picture. In that order, after rendering |
| **Ads** | |
| `npm run ads` | every ad into `ads/final/`, about 3 minutes |
| `node ads/make.mjs 3- feed` | one ad in one size (`feed`, `story` or `square`) |
| `node ads/make.mjs 1- story at=1,4,8` | only check frames at those seconds, into `ads/check/` |
| `node ads/sheet.mjs 600 a.jpg b.jpg` | puts pictures side by side in `ads/check/sheet.jpg` |
| `node ads/text.mjs` | checks the words against Meta's lengths, then writes `AD-TEXT.md` and `LOOK-AT-THE-ADS.html` |

- **How the ads are made:** `ads/studio/studio.js` draws every ad on one page, with the real site running inside a phone or laptop. Each ad is one entry in `ADS`; its `seek(t)` draws the moment `t`. `ads/make.mjs` steps through it at 30 frames a second and films it. `ads/sound.mjs` makes the sound from scratch, so there's no music licence to worry about. A new ad needs an entry in `ADS`, its name in `LIST` in `make.mjs`, and its words in `text.mjs`.
- **3D scenes** are in `render/scenes.js`, and the list of pictures in `render/jobs.mjs`. The big originals in `render/out/` aren't in git. The finished ones in `site/img/` are. If furniture in the room changes, all the room pictures and both masks must be rendered again, or the roller's edges won't line up.
- After a change to the site, run `npm run ads` again so the ads match it.

**Traps:** Playwright's full Chromium is blocked on this computer by Windows Smart App Control, so renders use installed Edge (leave that protection on). Newer versions of three-gpu-pathtracer don't work here, so keep the pinned ones. In `_headers` there may be only one `/*` block: on Cloudflare a second one replaced the first and the security headers were lost.

## h. Deployment
Cloudflare Pages project `paintlark` on Josh's account, `preview` branch only. noindex header and tag, robots.txt blocks all, never cached. The project exists, so never use `--force` again.

## i. Verification record
All of this was checked with the OLD pictures. Check again after the new ones are in.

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
