// Makes the Tarnfield Facebook cover from cover.html: node ads/cover/make.mjs
// Writes ads/final/tarnfield-facebook-cover.png (to upload) and, for checking, the phone and computer crops in ads/cover/check/.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
mkdirSync("ads/cover/check", { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1640, height: 720 } });
const url = pathToFileURL(resolve("ads/cover/cover.html")).href;
await p.goto(url); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: "ads/final/tarnfield-facebook-cover.png" });
await p.screenshot({ path: "ads/cover/check/computer.png", clip: { x: 0, y: 48, width: 1640, height: 624 } }); // what a computer shows
await p.screenshot({ path: "ads/cover/check/phone.png", clip: { x: 180, y: 0, width: 1280, height: 720 } });   // what a phone shows
await p.goto(url + "?guide=1"); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: "ads/cover/check/guides.png" });
await b.close(); console.log("Wrote ads/final/tarnfield-facebook-cover.png");
