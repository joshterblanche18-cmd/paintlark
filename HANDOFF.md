# HANDOFF: Paintlark demo website

Single source of truth. Written for a reader with no memory of earlier chats. No secrets here. Keep it under 15 KB.

Last updated: 2026-12-04 (session 1: folder made).

## a. What this is
A speculative demo: Josh (Tarnfield, tarnfieldstudio.com) will email it to Paintlark to show what a new website could look like. They have **not** asked for it. Their live site is LIVE-SITE-URL. Nothing is sent to the client for Josh: he presses Send himself.

Built with the website-creation skill: one page (plus a gallery page if they have one), plain HTML, CSS and a little JavaScript, free Cloudflare Pages hosting.

## b. Choices made (date, and who decided)
- **Wow moment:** WHAT IT IS, and why it fits their trade. Plays on every visit, waits for a visible tab, skips on a #link, fades with reduced motion.
- **Look:** colours sampled from THEIR logo (hex), two typefaces (names), pure white light mode with black text, pure black dark mode. Logo HEIGHT px on laptops.
- **All their content:** every service (count), every gallery kind and photo (count), every article, all contact details.
- **Reviews:** RATING from TOTAL Google reviews; N shown on the page, each with its real stars, plus "Read all TOTAL reviews on Google".
- **Quote builder:** sends to WHICH NUMBER (and why).
- Left out on Josh's say-so (with a test that fails if it comes back): ...

## c. Where things are
- `site/` is the whole website, ready to upload. `site/index.html` has generated regions: edit `site/js/config.js`, `site/css/site.css` or `scripts/build.mjs`, then `npm run build`.
- `site/js/config.js` holds every fact, with where it came from. `data/google-reviews.json` holds the Google numbers and reviews word for word.
- `media-src/` holds the client's own photos and logo. `docs/EMAIL-TO-CLIENT.md` is the pitch email (and the price, for Josh only). `docs/CHECK-WITH-CLIENT.md` lists what the client must confirm. `docs/email/` holds the email pictures.

| Command | What it does |
|---|---|
| `npm run serve` | http://localhost:4694 |
| `npx playwright test` | all tests, phone and laptop, JavaScript on and off |
| `npm run images` then `npm run brand` | photos, logos, share picture and icon from media-src/ |
| `npm run build` | refills site/index.html from config, reviews, photos and CSS |
| `npm run scan` | secrets scan (also runs inside deploy:preview) |
| `npm run deploy:preview` | scan, build .preview-dist/ (noindex, preview footer line), upload to the preview branch |
| `node scripts/link-check.mjs` | every link on the live preview |
| `node scripts/customer.mjs` | acts out customers on a phone, prints the WhatsApp messages (nothing sent) |
| `node scripts/email-pictures.mjs --gif=NAME.gif --ms=MS` | remakes docs/email/ from the live preview |

## d. Deployments
Preview only: https://preview.paintlark.pages.dev (Pages project `paintlark` on Josh's Cloudflare account, preview branch). noindex header and meta, robots.txt disallows all, Cache-Control no-store, footer line "Preview of a proposed new website. Version: date". Never add the client's real domain to this project.

## Price (Josh's decision)
Normal R12 000, Black Friday R9 600 (20% off if they go ahead by DEADLINE). One-off build, half up front, half before hand-over. No monthly care plan yet. The email mentions the 20% but no price.

## e. Next
1. ...

## f. Verification record
| Date | Command | Result |
|---|---|---|
| 2026-12-04 | | |

Not done yet (do if the client says yes): Lighthouse speed runs, fresh-eyes review, WhatsApp link-preview check on a real phone, hand-over pack, their own Cloudflare account, website DNS records only (never MX).
