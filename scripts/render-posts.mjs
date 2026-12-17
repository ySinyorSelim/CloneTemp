#!/usr/bin/env node
/**
 * Turns post files in content/posts/ into PNGs, without opening the studio.
 *
 *   node scripts/render-posts.mjs                  # every post
 *   node scripts/render-posts.mjs 2026-12-18-tip   # posts whose file name contains this
 *   node scripts/render-posts.mjs --url http://localhost:3000   # reuse a running server
 *
 * A post file is JSON: { "template": "<template id>", "formats": [...], "data": {...}, "brand": {...} }.
 * Output goes to content/out/<post>/<post>-<platform>-<width>x<height>.png.
 */
import { spawn } from "node:child_process";
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Playwright is not a project dependency; `require` also finds a global install.
const { chromium } = createRequire(import.meta.url)("playwright");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postsDir = path.join(root, "content", "posts");
const outDir = path.join(root, "content", "out");
const PORT = 4317;
const SIZES = {
  "ig-portrait": "instagram-1080x1350",
  "ig-square": "instagram-1080x1080",
  "ig-story": "instagram-1080x1920",
  "x-landscape": "x-1600x900",
};
const DEFAULT_FORMATS = ["ig-portrait", "x-landscape"];

const args = process.argv.slice(2);
const urlFlag = args.indexOf("--url");
const givenUrl = urlFlag >= 0 ? args[urlFlag + 1] : undefined;
const filters = args.filter((a, i) => !a.startsWith("--") && (urlFlag < 0 || i !== urlFlag + 1));

async function waitForServer(url) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Sunucu ${url} adresinde açılmadı.`);
}

const files = (await readdir(postsDir))
  .filter((f) => f.endsWith(".json"))
  .filter((f) => filters.length === 0 || filters.some((x) => f.includes(x)))
  .sort();
if (files.length === 0) {
  console.error("Eşleşen paylaşım dosyası yok.");
  process.exit(1);
}

// Branding shared by every rendered post, e.g. { "gameLogo": "/brand/fm27-logo.png" }.
const sharedBrand = await readFile(path.join(root, "content", "brand.json"), "utf8").then(JSON.parse, () => ({}));

const baseUrl = givenUrl ?? `http://localhost:${PORT}`;
const server = givenUrl
  ? null
  : spawn("npx", ["next", "dev", "-p", String(PORT)], { cwd: root, stdio: "ignore", detached: true });

let failed = false;
try {
  await waitForServer(`${baseUrl}/render`);
  const browser = await chromium.launch();
  for (const file of files) {
    const slug = file.replace(/\.json$/, "");
    const post = JSON.parse(await readFile(path.join(postsDir, file), "utf8"));
    post.brand = { ...sharedBrand, ...post.brand };
    const context = await browser.newContext({ viewport: { width: 1800, height: 1200 }, deviceScaleFactor: 1 });
    await context.addInitScript((value) => window.localStorage.setItem("fm-render-post", value), JSON.stringify(post));
    const page = await context.newPage();
    await page.goto(`${baseUrl}/render`);
    try {
      await page.waitForSelector("[data-render-ready]", { timeout: 60_000 });
    } catch {
      console.error(`✗ ${slug}: "${post.template}" şablonu çizilemedi.`);
      failed = true;
      await context.close();
      continue;
    }
    await page.waitForLoadState("networkidle");
    // The dev server draws its own badge over the page; keep it out of the images.
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await mkdir(path.join(outDir, slug), { recursive: true });
    for (const format of post.formats ?? DEFAULT_FORMATS) {
      const target = path.join(outDir, slug, `${slug}-${SIZES[format]}.png`);
      await page.locator(`[data-render-format="${format}"]`).screenshot({ path: target });
      console.log(`✓ ${path.relative(root, target)}`);
    }
    await context.close();
  }
  await browser.close();
} finally {
  if (server) process.kill(-server.pid);
}
process.exit(failed ? 1 : 0);
