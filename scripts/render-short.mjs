#!/usr/bin/env node
/**
 * Turns a list or starting-XI post in content/posts/ into a vertical MP4 for Reels and Shorts.
 *
 *   node scripts/render-short.mjs 2026-12-21-meydan-okumalar
 *   node scripts/render-short.mjs 2026-12-21 --url http://localhost:3000   # reuse a running server
 *
 * The post's `short` object holds the video text (order, outroTitle, outroCta);
 * title, subtitle, tag and items come from the post's `data`.
 * Each frame is drawn by the /short page and piped into ffmpeg, with a soundtrack from
 * scripts/short-music.py whose downbeats land on every item change (`short.seed` picks
 * key and chords; it defaults to the day of the month). Loudness is normalised to -14 LUFS.
 * Output: content/out/<post>/<post>-short-1080x1920.mp4 (30 fps, H.264, AAC).
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postsDir = path.join(root, "content", "posts");
const outDir = path.join(root, "content", "out");
const PORT = 4318;
const FPS = 30;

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

function encoder(target, music) {
  const ffmpeg = spawn(
    "ffmpeg",
    [
      "-y", "-loglevel", "error",
      "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
      "-i", music,
      "-map", "0:v", "-map", "1:a", "-shortest",
      "-af", "loudnorm=I=-14:TP=-2:LRA=11", "-ar", "48000",
      "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "128k",
      "-movflags", "+faststart",
      target,
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = new Promise((resolve, reject) => {
    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code} ile bitti`))));
  });
  return { stdin: ffmpeg.stdin, done };
}

const files = (await readdir(postsDir))
  .filter((f) => f.endsWith(".json"))
  .filter((f) => filters.length === 0 || filters.some((x) => f.includes(x)))
  .sort();
const shorts = [];
for (const file of files) {
  const post = JSON.parse(await readFile(path.join(postsDir, file), "utf8"));
  if (post.short) shorts.push({ slug: file.replace(/\.json$/, ""), post });
}
if (shorts.length === 0) {
  console.error("Eşleşen ve `short` alanı olan paylaşım dosyası yok.");
  process.exit(1);
}

const sharedBrand = await readFile(path.join(root, "content", "brand.json"), "utf8").then(JSON.parse, () => ({}));
const baseUrl = givenUrl ?? `http://localhost:${PORT}`;
const server = givenUrl
  ? null
  : spawn("npx", ["next", "dev", "-p", String(PORT)], { cwd: root, stdio: "ignore", detached: true });

try {
  await waitForServer(`${baseUrl}/short`);
  const browser = await chromium.launch();
  for (const { slug, post } of shorts) {
    const lineup = ["lineup", "nations-lineup"].includes(post.template);
    const short = {
      kind: lineup ? "lineup" : "list",
      brand: { ...sharedBrand, ...post.brand },
      // Lineup videos take the whole team from the post; list videos take the items.
      data: lineup
        ? { ...post.data, ...post.short }
        : { tag: post.data.tag, title: post.data.title, subtitle: post.data.subtitle, items: post.data.items, ...post.short },
    };
    const context = await browser.newContext({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 });
    await context.addInitScript((value) => window.localStorage.setItem("fm-render-short", value), JSON.stringify(short));
    const page = await context.newPage();
    await page.goto(`${baseUrl}/short`);
    await page.waitForSelector("[data-render-ready]", { timeout: 60_000 });
    await page.waitForLoadState("networkidle");
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });

    const duration = Number(await page.getAttribute("[data-short-duration]", "data-short-duration"));
    const frames = Math.ceil((duration / 1000) * FPS);
    await mkdir(path.join(outDir, slug), { recursive: true });
    const target = path.join(outDir, slug, `${slug}-short-1080x1920.mp4`);

    const timeline = JSON.parse(await page.getAttribute("[data-short-timeline]", "data-short-timeline"));
    const seed = post.short.seed ?? Number(/^\d{4}-\d{2}-(\d{2})/.exec(slug)?.[1] ?? 0);
    const music = path.join(outDir, slug, `${slug}-short-music.wav`);
    execFileSync("python3", [
      "-I", path.join(root, "scripts", "short-music.py"),
      "--hook", String(timeline.hook), "--slot", String(timeline.slot),
      "--count", String(timeline.count), "--outro", String(timeline.outro),
      "--seed", String(seed), music,
    ]);
    const { stdin, done } = encoder(target, music);
    const frame = page.locator("[data-short-frame]");

    for (let i = 0; i < frames; i += 1) {
      const ms = Math.round((i * 1000) / FPS);
      await page.evaluate((value) => window.fmShortSeek?.(value), ms);
      await page.waitForSelector(`[data-short-frame="${ms}"]`);
      const png = await frame.screenshot({ type: "png" });
      if (!stdin.write(png)) await new Promise((resolve) => stdin.once("drain", resolve));
      if (i % FPS === 0) process.stdout.write(`\r${slug}: ${Math.round((i / frames) * 100)}%`);
    }
    stdin.end();
    await done;
    process.stdout.write("\n");
    console.log(`✓ ${path.relative(root, target)} (${(duration / 1000).toFixed(1)} sn)`);
    await context.close();
  }
  await browser.close();
} finally {
  if (server) process.kill(-server.pid);
}
