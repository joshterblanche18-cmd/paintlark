# Changing it later

## Where the real files live
The working project is the **Paintlark** folder on Josh's computer. It has the website, the tools that draw and film the ads, the tests, and a full history of every change. **HANDOFF.md** in that folder explains all of it. The zips in this pack are finished copies made from it.

So for any change, the easiest way is: **tell Josh what you want.** He changes it there, the tests run, and you get a new zip.

## Putting up a new version of the site
When Josh sends a new **paintlark-website.zip**:
1. Go to **https://dash.cloudflare.com**, **Workers & Pages**, and click **paintlark-sample**.
2. Click **Create deployment** (it may say **Create new deployment** or **Upload new version**).
3. Choose **Production**.
4. Drag in the new zip and click **Save and Deploy**.
5. Check it on your phone (guide 01, Part B). The footer date shows the new version.

Going back to an older version: on the same page, click **Deployments**, find the older one, click the three dots, then **Rollback to this deployment**.

## Small changes you can ask for
| Change | Where Josh changes it |
|---|---|
| The paint colours you can tap | `site/js/config.js` |
| Words on the site | `site/index.html` |
| How fast the roller repaints | `site/js/site.js` |
| The price in the ads (after the 10th client) | `ads/studio/studio.js` and `ads/text.mjs`, then the ads are made again |
| The ad words | `ads/text.mjs`, which rewrites AD-TEXT.md |
| The Facebook cover | `ads/cover/cover.html` |

## Things that must not change
- The **"Sample design by Tarnfield. Paintlark isn't a real business."** line, at the top and bottom of the site and on every ad.
- The fake phone number and the **.example** email. They can never reach a real person.
- **No reviews, star ratings or customer results** on Paintlark. It has no customers.
- The site stays **hidden from Google**.
