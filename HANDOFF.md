# HANDOFF: the Paintlark sample website, and the Tarnfield ads

Single source of truth. Written for a reader with no memory of earlier chats. No secrets here.

Last updated: 5 December 2026 (end of session 2).

## START HERE
**The finished ads are in `ads/final/`** (open `ads/LOOK-AT-THE-ADS.html`), with their words in `ads/AD-TEXT.md` and the plain guide in `ads/SETUP-GUIDE.md`. Josh said "Yes, finish them" to the rough videos on 5 December 2026. **Nothing is published and no money is spent.** Publishing needs Josh's clear yes, and he types in any payment details.

Still open:
1. **The voice on videos 1 and 2 is done.** Josh asked for a voice he can sell with, "more human, less robotic, calmer", and a woman. Videos 1 and 2 now use **Kokoro** (Kokoro-82M, voice `af_heart`), a free voice engine that runs on this computer. Its licence is **Apache 2.0, so it may be used in paid ads**, with no account and no cost. Made a little slower (speed 0.92), warmed with light EQ, compression and a small room sound, and each clip evened out to about -16 LUFS so the voice sits clearly above the ducked music (the finished videos measure about -15.5 LUFS). The clips are in `ads/voice/`; `npm run ads` mixes them in with the music ducked underneath. The accent is American-neutral: Kokoro has no South African voice. Listening samples of three Kokoro women's voices (`af_heart`, `af_bella`, `bf_emma`, British) are in `ads/voice-samples/kokoro-*.mp3`. To switch voice, make the clips with that voice and run `npm run ads`. A real South African accent needs Leah from a paid Microsoft Azure Speech account (Josh's card), ElevenLabs on a paid plan, or Josh recording the lines himself. The old Edge Leah samples are for listening only: **never put those in an ad.**
2. **The Facebook Page, ad account and WhatsApp Business.** Josh has a separate chat called "Tarnfield Meta Business setup" that nobody here has read. Ask him whether they're ready.
3. **Where to run it, and the budget.** Suggestions in `ads/SETUP-GUIDE.md`: WhatsApp, Gqeberha plus 40 km, R100 a day for 14 days.

**The price** (Josh, 5 December 2026, "2999 deal from 3500"; 6 December 2026, "say 2,999 Rand" and "offer ends at the January 1st"): **R2,999 launch price, offer ends 1 January 2027, then R3,500, no monthly fees.** The end date replaced the earlier "first 10 clients" limit. Every ad shows the date, and the voice in videos 1 and 2 says "Two thousand, nine hundred and ninety-nine rand. Offer ends January the first." A real end date and the later price stated, so it isn't a made-up "was" price (Consumer Protection Act). After 1 January 2027, change `PRICE`, `LATER` and `ENDS` in `ads/studio/studio.js`, the words in `ads/text.mjs` and the voice lines 1d, 1e, 2d, 2e, then remake.

**Other things Josh asked for in session 2, all done:** the colour-change roller on the site is 3 seconds slower (4.3 s on a phone, 4.7 s on a laptop) so people see the whole change; every video is a little longer, with longer holds, but 15 seconds at most so Stories play it in one go.

**On GitHub** (Josh, 6 December 2026, "add this to github", then "make it public"): **public** repository https://github.com/joshterblanche18-cmd/paintlark, branch `main` (the local branch is `master`; `git push` is set up to push it to `main`). Before it went public, every commit's email was swapped for GitHub's private address (Josh: "hide my email"), like his other public repos; this folder is set to commit with that address. Anyone can read everything here, so never commit secrets: `npm run scan` before every push.

**Hand-over pack for Cam** (Josh asked 6 December 2026, "hand it over like we handed over Dan's"): `npm run handover` builds `handover/` (four guides as .md and .pdf, `paintlark-website.zip` = the hidden-from-Google preview build, `tarnfield-ads.zip` = ads/final, the ad words, the setup guide, the research) and `Paintlark-handover-for-Cam.zip` (about 33 MB) for Josh to send. Built like the Ferrez Guiding pack. Cam puts the site in Tarnfield's Cloudflare as `paintlark-sample`, optionally at paintlark.tarnfieldstudio.com (tarnfieldstudio.com's DNS is on Cloudflare). The zips aren't in git; run the command again after any change. Tested 6 December 2026: the unzipped site passed all 86 tests, and every file the ads page links to is in the ads zip.

## a. Where things stand
Josh runs Tarnfield (tarnfieldstudio.com), a two-person web design studio (Josh and Cam). He wants to advertise it on Facebook and Instagram, without using any real business's name.

| Part | State |
|---|---|
| **Sample website** for Paintlark, a made-up painting company | **Built, tested and live** at https://preview.paintlark.pages.dev, hidden from Google, with the fixed pictures |
| **Ad-making tools** (`ads/`) | **Working** |
| **Finished ads** | Eight ads in `ads/final/` (number 8 is the 30-second one), all selling the one-page offer with the price, with the realistic phone. Videos 1 and 2 have a calm woman's voice (Kokoro, licensed for ads) |
| **Facebook cover** | `ads/final/tarnfield-facebook-cover.png` (1640x720, Josh asked 5 December 2026): Tarnfield, "Websites and apps that bring in work.", websites, online bookings, online shops, apps and tools, Port Elizabeth and tarnfieldstudio.com, in the colours of tarnfieldstudio.com. Edit `ads/cover/cover.html`, then `node ads/cover/make.mjs` (it also writes phone and computer crops to `ads/cover/check/`). Words stay in the middle because phones cut the sides and computers the top and bottom; the bottom-left corner stays empty for the profile picture. No price on it, so it needn't change when the offer ends |
| **Research** | Done, see `docs/ADS-RESEARCH.md`. Josh chose the price. Meta's Ad Library needs a Facebook login, so it wasn't looked at |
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

### Added later the same night (Josh, in the Bennett chat). All done in session 2
- **A narrator on two videos:** "we need to work on the videos maybe 2 with ai voice narrrator". Read as: put an AI voice on the two videos that exist. Told to Josh: a natural South African accent; samples of a few voices reading the same script FIRST; nothing goes on a video until he picks one; the words stay on screen. Check that the voice may be used in paid ads and whether Meta wants AI voices labelled. Ask before paying for a voice. First scripts (he hasn't approved or changed them):
  - Video 1: "This website paints itself. Tap a colour, and everything changes. What could yours do? We're Tarnfield. We build one-page websites for South African businesses, and we set them up for you. Message us on WhatsApp."
  - Video 2: "Your customer taps a few answers, and the WhatsApp message writes itself. You get a quote request you can actually answer. One-page websites, set up for you, by Tarnfield. Message us on WhatsApp."
- **Two extra videos, much more creative:** "Let's be out of the box. We want to be more creative: flipping through the sides, maybe, and then maybe a big pink roller painting over the entire screen, and then Tanfield pops out with the WhatsApp and whatnot." He wants to see rough versions before the finished ones. Ideas told to him:
  1. The big pink roller (his idea): website screens whip past, stop dead on one, a huge pink roller paints over the whole screen, and Tarnfield pops out of the paint with the offer and WhatsApp. "The sides" was read as different websites. They must be our own made-up designs (for example a bakery, a gym, a salon).
  2. Peeling off the old website: an ugly, made-up old site flakes like old paint, a scraper peels it off in strips, a bright new site is underneath, then Tarnfield, the offer and WhatsApp.
- **A realistic phone in every ad, pictures and videos:** "let's change the phone-looking thing on the drawings or the advertisements to a real iPhone". Told to him: a realistic iPhone-style phone (thin even edges, metal frame, pill camera cut-out, status bar, side buttons, reflections, proper shadow), without the Apple logo or the word "iPhone". The bright colours behind it stay.
- **Faults seen while checking the first ads** (not Josh's words): no offer anywhere; the last card of the videos has only the web address, so add "Message us on WhatsApp"; the phone in the tall version of video 1 is small, with a lot of empty colour below (the bottom 35% must stay free of words); the "fresh coat" headline is hard to read where the paint edge cuts through "coat".

## c. What Josh still has to decide (the price is decided, see START HERE)
| Choice | What we know |
|---|---|
| Where a tap goes | Suggested: WhatsApp. The others are tarnfieldstudio.com or a Facebook form |
| Area | Suggested for a first test: Gqeberha and about 40 km around it. "South Africans" may mean he wants it wider |
| Budget | Suggested for a first test: R100 a day for 14 days, about R1 610 with VAT |
| Page and accounts | Not known whether Tarnfield has a Facebook Page, an ad account or WhatsApp Business. An ad can't run without a Page. Ask him (he has a separate chat about it) |
| Microsoft Azure account | Only if Josh wants a real South African accent (Leah) instead of the Kokoro voice |

Chosen while building, and Josh can change any of it: the trade, the name Paintlark, the look.

## d. Next steps
1. Josh listens to videos 1 and 2 with the voice on his phone. If he wants another voice, see START HERE.
2. When the Page and ad account are ready: walk Josh through `ads/SETUP-GUIDE.md`. Check every ad in Meta's own preview, for every place, so no words sit under the buttons and the "made-up business" line shows. Switch off Meta's automatic "enhancements".
3. Look at Meta's Ad Library signed in (country South Africa, "website design"), compare, and redo anything weak.
4. After 14 days: write down the numbers in the guide and decide with Josh.

**What's made,** in `ads/final/` (17 files). Open `ads/LOOK-AT-THE-ADS.html` to see them all.
| Ad | Kind | Shapes |
|---|---|---|
| 1 "This website paints itself." One slow colour change, then the offer | video, 15 s | feed, story and reel |
| 2 "Your customer taps. The message writes itself." | video, 15 s | feed, story and reel |
| 3 "Does your website need a fresh coat?" with the price sticker. A spare: the same idea as 7 | picture | feed, story and reel, square |
| 4 "Your customers are on their phones." with the price sticker | picture | feed, story and reel, square |
| 5 "Need a website in PE? Josh from Tarnfield lives here too." with the price sticker. Only for an ad set around PE | picture | feed, story and reel, square |
| 6 The big pink roller: bakery, gym, salon whip past, "Yours next?", a giant pink roller paints everything, Tarnfield pops out | video, 14.2 s | feed, story and reel |
| 7 Peel off the old website: an ugly 2009 site cracks, a scraper peels it off, the new site is underneath | video, 14.6 s | feed, story and reel |
| 8 The whole story (Josh, 6 December 2026: "one video that explains this website and explains Tarnfield … like a 30-second video"): videos 1, 2 and 6 joined with one voice over all of it, "Meet Paintlark. A sample website, made by Tarnfield." … "We're Tarnfield. We build websites like this for South African businesses." … price and end date. Made by `npm run ads:30` (`ads/combo.mjs`) from the finished videos, so run `npm run ads` first after any change. Josh plans to run it next to one Higgsfield video | video, 32 s | feed, story and reel |

Every video ends on the same card: Tarnfield, "One-page websites, built and set up for you.", the price with its limit, "Message us on WhatsApp" and tarnfieldstudio.com. The bakery (Crumblark), gym (Liftlark) and salon (Curllark) in video 6 are made up, and the video says so. The chat bubble on the WhatsApp button is a plain bubble, not WhatsApp's logo.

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
| `npm run ads` | every ad into `ads/final/`, about 15 minutes |
| `node ads/make.mjs 3- feed` | one ad in one size (`feed`, `story` or `square`) |
| `node ads/make.mjs 1- story at=1,4,8` | only check frames at those seconds, into `ads/check/` |
| `node ads/sheet.mjs 600 a.jpg b.jpg` | puts pictures side by side in `ads/check/sheet.jpg` |
| `node ads/text.mjs` | checks the words against Meta's lengths, then writes `AD-TEXT.md` and `LOOK-AT-THE-ADS.html` |

- **How the ads are made:** `ads/studio/studio.js` draws every ad on one page, with the real site running inside a phone or laptop. Each ad is one entry in `ADS`; its `seek(t)` draws the moment `t`. `ads/make.mjs` steps through it at 30 frames a second and films it. `ads/sound.mjs` makes the sound from scratch, so there's no music licence to worry about. The narrator's lines and their times are in `ads/narration.json`; `make.mjs` mixes in `ads/voice/<id>.wav` when all of an ad's clips are there. The phone is drawn by `phone()` in `studio.js` (realistic, no maker's logo or name), the shared last card by `offerEnd()`, the price sticker by `sticker()`, and the made-up bakery, gym and salon sites by `MOCK`. A new ad needs an entry in `ADS`, its name in `LIST` in `make.mjs`, and its words in `text.mjs`.
- **3D scenes** are in `render/scenes.js`, and the list of pictures in `render/jobs.mjs`. The big originals in `render/out/` aren't in git. The finished ones in `site/img/` are. If furniture in the room changes, all the room pictures and both masks must be rendered again, or the roller's edges won't line up.
- After a change to the site, run `npm run ads` again so the ads match it.

**Traps:** Playwright's full Chromium is blocked on this computer by Windows Smart App Control, so renders use installed Edge (leave that protection on). Newer versions of three-gpu-pathtracer don't work here, so keep the pinned ones. In `_headers` there may be only one `/*` block: on Cloudflare a second one replaced the first and the security headers were lost.

## h. Deployment
Cloudflare Pages project `paintlark` on Josh's account, `preview` branch only. noindex header and tag, robots.txt blocks all, never cached. The project exists, so never use `--force` again.

## i. Verification record

| Date | Check | Result |
|---|---|---|
| 5 Dec 2026 | `npx playwright test` on this computer, with the new pictures and the slower roller | 86 passed, 30 skipped (checks that only apply with JavaScript on, or only on phones) |
| 5 Dec 2026 | The same tests on the live preview (`BASE_URL=https://preview.paintlark.pages.dev`) | 86 passed, 30 skipped |
| 5 Dec 2026 | Live preview headers | 200, noindex, no-store, nosniff, X-Frame-Options DENY, Referrer-Policy and Permissions-Policy all present; live `site.js` has the slower roller |
| 5 Dec 2026 | New pictures by eye | room wide and tall, day and night: no floor line; front door clean; full name on every tin; white words still readable (the contrast test passed) |
| 5 Dec 2026 | Secrets scan, before each upload and commit | nothing found |
| 5 Dec 2026 | Ad files (`ffprobe`, `sharp`) | feed 1440 x 1800, story and reel 1440 x 2560, square 1440 x 1440; videos H.264, 30 fps, stereo AAC; lengths 14.97 s (1 and 2), 14.27 s (6), 14.67 s (7), all under 15 s; loudness -16 to -20 LUFS |
| 5 Dec 2026 | Ads by eye, at phone size, every video in frames and every picture in every shape | fixed on the way: paint edge cutting "coat", price breaking over two lines, sticker covering headlines, oversized chat icon, missing web address on video 7's last card, video 6's first frame blank, video 2's phone covering the "made-up business" line |
| 5 Dec 2026 | Ad words (`node ads/text.mjs`) | all within Meta's lengths |

Not done: a South African accent (Kokoro has none; Leah needs Josh's Azure account), Meta's own preview of the ads (needs the ad account), a check on a real phone, Meta's Ad Library (needs a Facebook login), and the CIPC name check. Nobody has listened to the finished sound on a phone yet.
