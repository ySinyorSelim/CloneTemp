#!/usr/bin/env node
// Kaynak sitelerden taktik KÜNYESİNİ toplar (başlık, yazar, diziliş, stil, sonuç, link).
// Yazarın metni, ekran görüntüleri ve taktik dosyası alınmaz; konu metni bu
// künyeden özgün olarak yazılır ve kaynak linki verilir.
//
// Kullanım: node tools/taktik-botu/collect.mjs
// Çıktı:    tools/taktik-botu/data/taktikler.json  (yeni bulunanlar "yeni: true")

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "data");
const OUT_FILE = join(DATA_DIR, "taktikler.json");
const FM_VERSION = "FM27";
const USER_AGENT = "Mozilla/5.0 (compatible; taktik-botu/0.1)";
const DELAY_MS = 1500;

const SOURCES = {
  fmscout: "https://www.fmscout.com/f-fm27-tactics-index.html",
  fmarena:
    "https://fm-arena.com/forums/football-manager-2027-tactics-sharing-section.8/",
};

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', "#039": "'", nbsp: " " };

function text(htmlFragment) {
  return htmlFragment
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#?\w+);/g, (m, k) => ENTITIES[k] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

async function get(url) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.text();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// "4231", "4-2-3-1", "4 3 3" -> "4-2-3-1"; tanınmıyorsa null
function normalizeFormation(raw) {
  if (!raw) return null;
  const m = raw.match(/\b(\d(?:[-\s]?\d){2,4})\b/);
  if (!m) return null;
  const digits = m[1].replace(/\D/g, "").split("").map(Number);
  const outfield = digits.reduce((a, b) => a + b, 0);
  return outfield === 10 ? digits.join("-") : null;
}

function parseFmScout(html) {
  const rows = html.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) ?? [];
  const out = [];
  for (const row of rows) {
    const cells = (row.match(/<td[^>]*>[\s\S]*?<\/td>/g) ?? []).map(text);
    const link = row.match(/href="(c-fm27-tactics\.html\?id=(\d+))"/);
    if (cells.length < 9 || !link) continue;
    const [level, title, , author, philosophy, style, shape, testedTeam, goals] =
      cells;
    const score = goals.match(/(\d+)\s*-\s*(\d+)/);
    out.push({
      id: `fmscout-${link[2]}`,
      kaynak: "FM Scout",
      kaynakLink: `https://www.fmscout.com/${link[1]}`,
      baslik: title,
      yazar: author,
      dizilis: normalizeFormation(shape) ?? normalizeFormation(title),
      takimSeviyesi: level || null,
      felsefe: philosophy || null,
      stil: style ? style.split(",").map((s) => s.trim()) : [],
      testTakimi: testedTeam || null,
      atilanGol: score ? Number(score[1]) : null,
      yenilenGol: score ? Number(score[2]) : null,
    });
  }
  return out;
}

function parseFmArena(html) {
  const out = [];
  const items = html.split(/<div class="structItem /).slice(1);
  for (const item of items) {
    const link = item.match(/href="(\/threads\/[^"/]+\.(\d+)\/)"[^>]*>([\s\S]*?)<\/a>/);
    if (!link || /structItem--sticky|is-sticky/.test(item.slice(0, 300))) continue;
    const author = item.match(/data-author="([^"]+)"/);
    const title = text(link[3]);
    out.push({
      id: `fmarena-${link[2]}`,
      kaynak: "FM-Arena",
      kaynakLink: `https://fm-arena.com${link[1]}`,
      baslik: title,
      yazar: author ? author[1] : null,
      dizilis: normalizeFormation(title),
      takimSeviyesi: null,
      felsefe: null,
      stil: [],
      testTakimi: null,
      atilanGol: null,
      yenilenGol: null,
    });
  }
  return out;
}

// thefmu.net İndirmeler > "FM27 Taktikler" formundaki alanlara eşleme.
// null kalan alanlar kaynak konudaki taktik ekranından doldurulur.
function toFmuFields(t) {
  return {
    kategori: `${FM_VERSION} Taktikler`,
    fmSurumu: FM_VERSION,
    topaSahipkenDizilis: t.dizilis,
    topRakipteykenDizilis: null,
    oynananMac: null,
    atilanGol: t.atilanGol,
    galibiyet: null,
    beraberlik: null,
    yenilgi: null,
  };
}

async function loadExisting() {
  try {
    return JSON.parse(await readFile(OUT_FILE, "utf8"));
  } catch {
    return [];
  }
}

async function main() {
  const existing = await loadExisting();
  const known = new Map(existing.map((t) => [t.id, t]));

  const collected = [];
  const scout = parseFmScout(await get(SOURCES.fmscout));
  console.log(`FM Scout: ${scout.length} taktik`);
  collected.push(...scout);
  await sleep(DELAY_MS);
  const arena = parseFmArena(await get(SOURCES.fmarena));
  console.log(`FM-Arena: ${arena.length} taktik`);
  collected.push(...arena);

  let added = 0;
  for (const t of collected) {
    if (known.has(t.id)) continue;
    known.set(t.id, {
      ...t,
      fmu: toFmuFields(t),
      durum: "yeni",
      bulunma: new Date().toISOString().slice(0, 10),
    });
    added += 1;
  }

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(OUT_FILE, `${JSON.stringify([...known.values()], null, 2)}\n`);
  console.log(`${added} yeni taktik eklendi, toplam ${known.size} -> ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
