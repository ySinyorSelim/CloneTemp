#!/usr/bin/env node
/**
 * Renders the channel covers from scripts/brand/cover.html.
 *
 *   node scripts/render-brand.mjs
 *
 * Output in content/out/brand/: YouTube banner (2560×1440, text inside the 1546×423
 * area every device shows) and X header (1500×500, text kept clear of the profile photo).
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "content", "out", "brand");
const page = pathToFileURL(path.join(root, "scripts", "brand", "cover.html")).href;

const covers = [
  { file: "youtube-banner-2560x1440.png", w: 2560, h: 1440, sx: 507, sy: 508, sw: 1546, sh: 423 },
  { file: "x-header-1500x500.png", w: 1500, h: 500, sx: 380, sy: 70, sw: 1040, sh: 330 },
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
for (const c of covers) {
  const tab = await browser.newPage({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 1 });
  const query = new URLSearchParams(Object.fromEntries(["w", "h", "sx", "sy", "sw", "sh"].map((k) => [k, String(c[k])])));
  await tab.goto(`${page}?${query}`);
  await tab.waitForSelector("body[data-ready]");
  await tab.locator("#cover").screenshot({ path: path.join(out, c.file) });
  console.log(`✓ content/out/brand/${c.file}`);
  await tab.close();
}
await browser.close();
