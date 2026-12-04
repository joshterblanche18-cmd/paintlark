// Runs on phone and laptop, each with JavaScript on and off (playwright.config.mjs).
import { test, expect } from "@playwright/test";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { CONFIG as K, buildQuoteMessage, paintFor } from "../site/js/config.js";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const html = read("site/index.html"), visible = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const js = (t, on) => t.skip(!on, "JavaScript only");
const painted = page => page.waitForFunction(() => !document.documentElement.classList.contains("hero-hold") && getComputedStyle(document.querySelector(".coat")).clipPath === "none", null, { timeout: 15000 });
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe("honesty: this is a sample, and it says so", () => {
  test("the label is the first thing on the page, and again in the footer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".sample")).toContainText("Sample design by Tarnfield. Paintlark isn't a real business.");
    await expect(page.locator(".sample")).toBeInViewport();
    await expect(page.locator(".foot")).toContainText("Paintlark isn't a real business.");
  });
  test("no invented reviews, stars, ratings, years or customer numbers", () => {
    expect(html).not.toMatch(/<blockquote|aggregateRating|reviewCount|ratingValue|application\/ld\+json/i);
    expect(visible).not.toMatch(/\b[1-5]([.,]\d)? (out of 5|stars)\b|\d+ reviews|since (19|20)\d\d|\d+\+? years|(happy|satisfied) (customers|clients)|\d+\+? (homes|jobs|customers|clients)/i);
  });
  test("the made-up phone and email can't reach a stranger", () => {
    expect(K.contact.phoneDisplay.replace(/\s/g, "")).toMatch(/^0\d\d0{7}$/);
    expect(K.contact.email).toMatch(/\.example$/);
    expect(html).not.toMatch(/href="(tel|mailto):/);
    const wa = [...html.matchAll(/wa\.me\/(\d+)/g)].map(m => m[1]); expect(wa.length).toBeGreaterThan(0);
    for (const n of wa) expect(n).toBe(K.studio.wa);
  });
  test("no other business's name, no AI credit, no long dashes", () => {
    const all = [html, read("site/js/site.js"), read("site/js/config.js"), read("site/404.html")].join("\n");
    expect(all).not.toMatch(/bennett|kay'?s automatic|ferrez|claude|anthropic|openai|chatgpt/i);
    expect(html).not.toMatch(/[–—]|&mdash;|&ndash;/);
  });
});

test.describe("files", () => {
  test("the page is up to date with its sources", () => { execFileSync(process.execPath, ["scripts/build.mjs", "--check"], { cwd: new URL("..", import.meta.url) }); });
  test("every picture exists: six colours, day and night, laptop and phone", () => {
    const has = f => expect(existsSync(new URL("../site/img/" + f + ".webp", import.meta.url)), f).toBe(true);
    for (const c of ["bare", ...K.colours.map(c => c.id)]) for (const n of ["", "-night"]) { has(`room/tall-${c}${n}`); has(`room/wide-${c}${n}`); has(`room/wide-${c}${n}-1200`); }
    for (const n of ["", "-night"]) { has("room/tall-front" + n); has("room/wide-front" + n); }
    for (const c of K.colours) { has("roller/" + c.id); for (const s of K.services) has(`scene/${s.id}-${c.id}`); }
  });
  test("no picture is heavy", () => { const d = new URL("../site/img/", import.meta.url); for (const s of readdirSync(d)) for (const f of readdirSync(new URL(s + "/", d))) expect(statSync(new URL(s + "/" + f, d)).size, f).toBeLessThan(260 * 1024); });
});

test.describe("sums and messages", () => {
  test("the paint calculator is right", () => {
    const p = paintFor({ length: 5, width: 4, height: 2.6, doors: 1, windows: 2, coats: 2 }); // 46.8 - 1.6 - 3 = 42.2 m2
    expect(p.area).toBeCloseTo(42.2); expect(p.litres).toBeCloseTo(10.55); expect([p.five, p.one]).toEqual([2, 1]);
    expect(paintFor({ length: 1.5, width: 1.5, height: 2.2, doors: 5, windows: 6, coats: 2 })).toEqual({ area: 0, litres: 0, five: 0, one: 0 });
    for (let l = 1.5; l < 12; l += 0.5) { const q = paintFor({ length: l, width: 3, height: 2.6, doors: 1, windows: 1, coats: 2 }); expect(q.five * 5 + q.one).toBeGreaterThanOrEqual(q.litres - 1e-6); expect(q.five * 5 + q.one - q.litres).toBeLessThan(2.01); }
  });
  test("blank answers are left out of the message", () => {
    expect(buildQuoteMessage({})).toBe("Hi Paintlark, I'd like a quote, please.\n\nThanks!");
    expect(buildQuoteMessage({ job: "Roofs", suburb: " Walmer ", name: "Sam" })).toBe("Hi Paintlark, I'd like a quote, please.\n\nJob: Roofs\nWhere: Walmer\n\nThanks, Sam!");
  });
});

test.describe("in the browser", () => {
  test("no errors and no sideways scrolling, 320 to 1920", async ({ page }) => {
    const errors = []; page.on("pageerror", e => errors.push(e.message)); page.on("console", m => m.type() === "error" && errors.push(m.text()));
    await page.goto("/");
    for (const w of [320, 360, 390, 768, 1024, 1440, 1920]) { await page.setViewportSize({ width: w, height: 800 }); expect(await overflow(page), w + "px").toBeLessThanOrEqual(0); }
    expect(errors).toEqual([]);
  });
  test("headline, quote button and all six colours are on the first screen", async ({ page, javaScriptEnabled }) => {
    for (const [w, h] of page.viewportSize().width < 700 ? [[390, 844], [390, 720], [360, 740], [375, 667]] : [[1440, 900], [1366, 768], [1280, 720]]) {
      await page.setViewportSize({ width: w, height: h }); await page.goto("/");
      const seen = [".coat h1", ".hero-cta .btn", ...(javaScriptEnabled ? [".chip >> nth=0", ".chip >> nth=5"] : [])];
      for (const s of seen) { const b = await page.locator(s).first().boundingBox(); expect(b.y + b.height, `${s} at ${w}x${h}`).toBeLessThanOrEqual(h); expect(b.x + b.width).toBeLessThanOrEqual(w); }
      if (javaScriptEnabled) { const btn = await page.locator(".hero-cta").boundingBox(), ch = await page.locator(".chips").boundingBox(); expect(ch.y, `chips clear of the buttons at ${w}x${h}`).toBeGreaterThanOrEqual(btn.y + btn.height); }
    }
  });
  test("every in-page link lands just under the header", async ({ page }) => {
    await page.goto("/"); const ids = await page.$$eval('a[href^="#"]', a => [...new Set(a.map(x => x.getAttribute("href")))]);
    for (const h of ids) expect(await page.locator(h).count(), h).toBe(1);
    for (const h of ids.filter(h => h !== "#top" && h !== "#main")) {
      await page.goto("/" + h);
      await expect.poll(() => page.evaluate(s => Math.abs(document.querySelector(s).getBoundingClientRect().top - document.querySelector(".bar").getBoundingClientRect().bottom), h), { message: h }).toBeLessThanOrEqual(3);
    }
  });
  test("white is white and black is black", async ({ page, javaScriptEnabled }) => {
    await page.goto("/"); const look = () => page.evaluate(() => [document.body, document.querySelector(".bar")].map(e => getComputedStyle(e).backgroundColor).concat(getComputedStyle(document.body).color));
    expect(await look()).toEqual(["rgb(255, 255, 255)", "rgb(255, 255, 255)", "rgb(17, 17, 17)"]);
    js(test, javaScriptEnabled); await page.locator(".theme").click();
    expect(await look()).toEqual(["rgb(0, 0, 0)", "rgb(0, 0, 0)", "rgb(255, 255, 255)"]);
    await expect.poll(() => page.evaluate(() => document.querySelector(".coat img").currentSrc)).toContain("-night");
    await page.reload(); expect((await look())[0]).toBe("rgb(0, 0, 0)");
  });
  test("the logo is big and the menu fits a small phone", async ({ page }) => {
    await page.goto("/"); expect((await page.locator(".bar .logo svg").boundingBox()).height).toBeGreaterThanOrEqual(page.viewportSize().width >= 1000 ? 42 : 38);
    for (const w of [320, 360, 390]) { await page.setViewportSize({ width: w, height: 700 }); const b = await page.locator(".menu summary").boundingBox(); expect(b.x + b.width, w + "px").toBeLessThanOrEqual(w); }
  });
  test("the phone menu opens, goes to the right place and closes", async ({ page, javaScriptEnabled }) => {
    test.skip(page.viewportSize().width > 1080, "big screens show the links"); await page.goto("/");
    await page.locator(".menu summary").click(); await page.locator(".menu-panel a", { hasText: "Contact" }).click(); await expect(page).toHaveURL(/#contact$/);
    if (javaScriptEnabled) await expect(page.locator(".menu-panel")).toBeHidden();
  });
  test("small text and buttons are big enough to tap", async ({ page, javaScriptEnabled }) => {
    js(test, javaScriptEnabled); await page.goto("/");
    const small = await page.$$eval(".btn, .chip, .icon, .qform input, .qform select, .sliders input", e => e.filter(x => x.offsetParent && x.getBoundingClientRect().height < 34).map(x => x.className || x.id)); expect(small).toEqual([]);
  });
  test("without JavaScript the wall is painted and the words show", async ({ page, javaScriptEnabled }) => {
    test.skip(javaScriptEnabled, "no-JavaScript only"); await page.goto("/");
    await expect(page.locator(".coat h1")).toBeVisible(); expect(await page.evaluate(() => getComputedStyle(document.querySelector(".coat")).clipPath)).toBe("none");
    await expect(page.locator(".chips")).toBeHidden(); await expect(page.locator(".theme")).toBeHidden(); await expect(page.locator("#qform noscript p")).toBeVisible();
  });
  test("unknown addresses get a friendly page", async ({ page }) => { const r = await page.goto("/no-such-page"); expect(r.status()).toBe(404); await expect(page.locator("h1")).toContainText("isn't here"); });
});

test.describe("the roller", () => {
  test.beforeEach(({ javaScriptEnabled }) => js(test, javaScriptEnabled));
  test("paints the wall by itself, on every visit", async ({ page }) => {
    for (let v = 0; v < 2; v++) {
      await page.goto("/"); expect(await page.evaluate(() => document.documentElement.classList.contains("hero-hold") || getComputedStyle(document.querySelector(".coat")).clipPath !== "none")).toBe(true);
      await expect(page.locator(".hero")).toHaveClass(/painting/, { timeout: 8000 }); await painted(page); await expect(page.locator(".hero")).not.toHaveClass(/painting/);
    }
  });
  test("waits while the tab is in the background", async ({ page }) => {
    await page.addInitScript(() => { window.__v = "hidden"; Object.defineProperty(document, "visibilityState", { get: () => window.__v }); });
    await page.goto("/"); await page.waitForTimeout(3600); expect(await page.evaluate(() => document.documentElement.classList.contains("hero-hold"))).toBe(true);
    await page.evaluate(() => { window.__v = "visible"; document.dispatchEvent(new Event("visibilitychange")); }); await painted(page);
  });
  test("is skipped when arriving at a section, and with reduced motion", async ({ page, browser, baseURL }) => {
    await page.goto("/#quote"); expect(await page.evaluate(() => getComputedStyle(document.querySelector(".coat")).clipPath)).toBe("none");
    const ctx = await browser.newContext({ reducedMotion: "reduce" }), p = await ctx.newPage(); await p.goto(baseURL + "/"); await p.waitForTimeout(700);
    expect(await p.evaluate(() => getComputedStyle(document.querySelector(".coat")).clipPath)).toBe("none"); await p.locator('[data-colour="algoa"]').click();
    await expect.poll(() => p.evaluate(() => document.querySelector(".coat img").currentSrc)).toContain("algoa"); await expect(p.locator(".roller")).toBeHidden(); await ctx.close();
  });
  test("tapping a colour repaints the wall, the site, the pictures and the quote", async ({ page }) => {
    await page.goto("/"); await painted(page);
    for (const c of [K.colours[1], K.colours[4]]) {
      await page.locator(`[data-colour="${c.id}"]`).click(); await expect(page.locator(`[data-colour="${c.id}"]`)).toHaveAttribute("aria-pressed", "true"); await expect(page.locator('.chip[aria-pressed="true"]')).toHaveCount(1);
      await expect(page.locator(".hero")).toHaveClass(/painting/, { timeout: 8000 }); await painted(page);
      expect(await page.evaluate(() => document.querySelector(".coat img").currentSrc)).toContain("-" + c.id);
      await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--paint").trim())).toBe(`rgb(${[1, 3, 5].map(i => parseInt(c.hex.slice(i, i + 2), 16)).join(", ")})`);
      await expect(page.locator("#q-preview")).toContainText("Colour: " + c.name);
    }
    await page.locator("#sv-cracks").scrollIntoViewIfNeeded(); await expect(page.locator("#sv-cracks .shot > img").first()).toHaveAttribute("src", /cracks-karoo/);
  });
  test("tapping fast never leaves the wall half painted", async ({ page }) => {
    await page.goto("/"); for (const c of ["algoa", "fynbos", "protea", "kingfisher"]) { await page.locator(`[data-colour="${c}"]`).click(); await page.waitForTimeout(180); }
    await page.waitForTimeout(2600); await painted(page); expect(await page.evaluate(() => document.querySelector(".coat img").currentSrc)).toContain("kingfisher"); await expect(page.locator(".hero")).not.toHaveClass(/painting/);
  });
  test("?colour= opens the site in that colour", async ({ page }) => { await page.goto("/?colour=algoa"); await page.waitForFunction(() => document.querySelector(".hero.painting")); await painted(page); expect(await page.evaluate(() => document.querySelector(".coat img").currentSrc)).toContain("algoa"); });
  test("white words are readable on every painted wall (4.5 to 1, huge headline 3 to 1), day and night", async ({ browser, baseURL, page }) => {
    test.setTimeout(120000); const phone = page.viewportSize().width < 700, lum = x => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
    for (const night of [false, true]) {
      const ctx = await browser.newContext({ reducedMotion: "reduce" }), p = await ctx.newPage(); if (night) await p.addInitScript(k => localStorage.setItem(k, "dark"), K.business.themeKey);
      for (const [width, height] of phone ? [[390, 844], [390, 664], [360, 640], [320, 568], [768, 1024]] : [[1440, 900], [1100, 768], [1920, 1080]]) { await p.setViewportSize({ width, height }); for (const c of K.colours) {
        await p.goto(baseURL + "/?colour=" + c.id); await expect.poll(() => p.evaluate(() => { const i = document.querySelector(".coat img"); return i.complete && i.currentSrc; })).toContain("-" + c.id); await p.waitForTimeout(350);
        const boxes = await p.evaluate(() => [...document.querySelectorAll(".coat h1, .coat .lede")].flatMap(e => { const need = e.matches("h1") ? 3 : 4.5, r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].filter(b => b.width > 4).map(b => ({ x: b.x, y: b.y, width: b.width, height: b.height, need })); }));
        await p.addStyleTag({ content: ".copy h1, .copy p { color: transparent !important; transition: none !important; }" }); expect(boxes.length).toBeGreaterThan(3);
        for (const { need, ...clip } of boxes) { const { data } = await sharp(await p.screenshot({ clip })).resize(24, 8, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let worst = 99; for (let i = 0; i < data.length; i += 3) worst = Math.min(worst, 1.05 / (0.2126 * lum(data[i]) + 0.7152 * lum(data[i + 1]) + 0.0722 * lum(data[i + 2]) + 0.05)); expect(worst, `${c.id}${night ? " night" : ""} ${width}x${height}`).toBeGreaterThanOrEqual(need); }
      } } await ctx.close();
    }
  });
});

test.describe("tools", () => {
  test.beforeEach(({ javaScriptEnabled }) => js(test, javaScriptEnabled));
  test("the calculator slides, counts tins and fills in the quote", async ({ page }) => {
    await page.goto("/#paint"); await page.locator("#p-length").fill("8"); const p = paintFor({ length: 8, width: 4, height: 2.6, doors: 1, windows: 2, coats: 2 });
    await expect(page.locator("#p-litres")).toHaveText(p.litres.toFixed(1)); await expect(page.locator("#p-tins .tin:not(.one)")).toHaveCount(p.five); await expect(page.locator("#p-tins .one")).toHaveCount(p.one);
    await page.locator("#p-use").click(); await expect(page.locator("#q-preview")).toContainText(`Paint: about ${p.litres.toFixed(1)} litres, for a 8 x 4 m room`);
  });
  test("a service's link picks that job, and typing fills the message", async ({ page }) => {
    await page.goto("/"); await page.locator("#sv-roofs a").click(); await expect(page.locator("#q-job")).toHaveValue("Roofs"); await page.fill("#q-suburb", "Walmer"); await page.fill("#q-name", "Thandi");
    for (const t of ["Job: Roofs", "Where: Walmer", "Thanks, Thandi!"]) await expect(page.locator("#q-preview")).toContainText(t);
  });
  test("sending, calling and emailing only explain what would happen", async ({ page }) => {
    let left = false; page.on("popup", () => { left = true; }); await page.goto("/#quote"); await page.locator("#qform button[type=submit]").click();
    await expect(page.locator("#sample")).toContainText("nothing was sent"); await expect(page.locator("#sample a")).toHaveAttribute("href", new RegExp("wa.me/" + K.studio.wa)); await page.keyboard.press("Escape"); await expect(page.locator("#sample")).toBeHidden();
    for (const k of ["phone", "email"]) { await page.locator(`#contact [data-sample=${k}]`).click(); await expect(page.locator("#sample")).toContainText("goes nowhere"); await page.getByRole("button", { name: "Back to the sample" }).click(); }
    expect(left).toBe(false);
  });
  test("the map only loads when asked for", async ({ page }) => {
    await page.context().route("https://www.google.com/**", r => r.fulfill({ status: 200, body: "map" })); await page.goto("/#contact"); await page.waitForTimeout(500); await expect(page.locator("#map iframe")).toHaveCount(0); await page.locator("#map-show").click(); await expect(page.locator("#map iframe")).toHaveCount(1);
  });
});
