#!/usr/bin/env node
/**
 * Turns a list, starting-XI, tip or poll post in content/posts/ into a vertical MP4 for Reels and Shorts.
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

/** Which /short video a post template becomes. */
function videoKind(template) {
  if (["lineup", "nations-lineup"].includes(template)) return "lineup";
  if (["tip", "poll"].includes(template)) return "steps";
  return "list";
}

/** The video's data: card text from the post, hook and question text from `post.short`. */
function videoData(post) {
  const { data } = post;
  switch (videoKind(post.template)) {
    case "lineup":
      return { ...data, ...post.short };
    case "steps":
      return post.template === "tip"
        ? { tag: data.tag, title: data.title, subtitle: data.intro, unit: "adım", slotMs: 3000,
            cards: data.steps.map((step, i) => ({ mark: String(i + 1), title: step })), ...post.short }
        : { tag: data.tag, title: data.question, subtitle: data.intro, unit: "seçenek", slotMs: 2400,
            cards: data.options.map((o, i) => ({ mark: "ABCDEF"[i], title: o.label, detail: o.detail })), ...post.short };
    default:
      return { tag: data.tag, title: data.title, subtitle: data.subtitle, items: data.items, ...post.short };
  }
}

/** A licensed track from content/music/library.json for this video, or null to keep the synthesised one. */
async function pickTrack(post, kind, seed) {
  const library = await readFile(path.join(root, "content", "music", "library.json"), "utf8").then(JSON.parse, () => ({ tracks: [] }));
  const tracks = library.tracks ?? [];
  if (post.short.track) {
    const named = tracks.find((t) => t.file === post.short.track);
    if (!named) throw new Error(`content/music/library.json içinde ${post.short.track} yok.`);
    return named;
  }
  if (post.short.music === "synth") return null;
  const mood = post.short.music ?? (kind === "steps" ? "lofi" : "drive");
  const fitting = tracks.filter((t) => (t.mood ?? []).includes(mood));
  return fitting.length ? fitting[seed % fitting.length] : null;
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
    const short = { kind: videoKind(post.template), brand: { ...sharedBrand, ...post.brand }, data: videoData(post) };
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
      "--seed", String(seed),
      "--style", post.short.music === "lofi" || (!post.short.music && videoKind(post.template) === "steps") ? "lofi" : "drive",
      music,
    ]);
    const track = await pickTrack(post, videoKind(post.template), seed);
    if (track) {
      // A licensed track from content/music replaces the synthesised one: trimmed, faded out at the end.
      const seconds = duration / 1000;
      execFileSync("ffmpeg", [
        "-y", "-loglevel", "error", "-ss", String(track.start ?? 0), "-i", path.join(root, "content", "music", track.file),
        "-t", String(seconds), "-af", `afade=t=in:d=0.2,afade=t=out:st=${Math.max(0, seconds - 1.5)}:d=1.5`,
        "-ar", "44100", "-ac", "2", music,
      ]);
      console.log(`\n♪ ${track.title} — ${track.artist} (${track.license})${track.credit ? `\n  Açıklamaya ekle: ${track.credit}` : ""}`);
    }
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
