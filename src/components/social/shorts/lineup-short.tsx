import { CardFrame, Flag } from "../frame";
import { getFormat } from "../formats";
import { formationSpots, PitchLines, type LineupData } from "../templates/lineup";
import type { Brand } from "../types";
import { clamp, easeIn, easeOut, motion, progress } from "./motion";

export type LineupShortData = Pick<
  LineupData,
  "tag" | "title" | "subtitle" | "teamNation" | "formation" | "players" | "coachLabel" | "coach" | "benchLabel" | "bench"
> & {
  /** Curiosity line under the hook title. */
  teaser?: string;
  /** Shown under the pitch while the team fills in. */
  pickPrompt?: string;
  outroTitle: string;
  outroLine?: string;
  outroCta: string;
};

/** Timeline, in milliseconds. One bar of the soundtrack per line of the team. */
const HOOK = 2400;
const SLOT = 2000;
const OUTRO = 4000;

type Line = { label: string; players: number[] };

/** Goalkeeper, each outfield line back to front, then the bench and coach. */
function teamLines(data: LineupShortData): Line[] {
  const spots = formationSpots(data.formation);
  const depths = [...new Set(spots.map((s) => s.depth))];
  const lines = depths.map((depth, i) => {
    const label =
      i === 0 ? "Kaleci" : i === 1 ? "Defans" : i === depths.length - 1 ? "Forvet" : "Orta saha";
    return {
      label,
      players: spots.flatMap((s, index) => (s.depth === depth && data.players[index] ? [index] : [])),
    };
  });
  return lines.filter((line) => line.players.length > 0);
}

function slotCount(data: LineupShortData): number {
  const extras = data.bench.length > 0 || data.coach ? 1 : 0;
  return teamLines(data).length + extras;
}

export function lineupShortDuration(data: LineupShortData): number {
  return HOOK + slotCount(data) * SLOT + OUTRO;
}

/** Section lengths in seconds, for the soundtrack. */
export function lineupShortTimeline(data: LineupShortData) {
  return { hook: HOOK / 1000, slot: SLOT / 1000, count: slotCount(data), outro: OUTRO / 1000 };
}

/**
 * Vertical position of a line, in percent. A 9:16 frame leaves a squat pitch, so lines
 * are spaced evenly instead of at real depths, which would crowd the keeper into the back line.
 */
function lineTop(lineIndex: number, count: number): number {
  return 89 - (lineIndex * 76) / Math.max(count - 1, 1);
}

/** When the player at `order` in a line pops in, so a line lands on the beats of its bar. */
function popTime(lineIndex: number, order: number, size: number): number {
  const step = size > 1 ? Math.min(SLOT / 4, (SLOT - 700) / (size - 1)) : 0;
  return HOOK + lineIndex * SLOT + 120 + order * step;
}

/**
 * Vertical (9:16) starting XI video for Reels and Shorts, drawn for a given time `t`.
 * Hook title → the team fills the pitch line by line, back to front → bench and coach → question.
 */
export function LineupShort({ data, brand, t }: { data: LineupShortData; brand: Brand; t: number }) {
  const format = getFormat("ig-story");
  const spots = formationSpots(data.formation);
  const lines = teamLines(data);
  const slots = slotCount(data);
  const listEnd = HOOK + slots * SLOT;
  const duration = listEnd + OUTRO;

  // The hook title is on screen from the first frame: that frame is the cover in the Shorts feed.
  const hookIn = 1;
  const hookOut = easeIn(progress(t, HOOK - 450, 400));
  const teaserIn = easeOut(progress(t, 700, 450));
  const bodyIn = easeOut(progress(t, HOOK - 150, 450));
  const bodyOut = easeIn(progress(t, listEnd - 100, 450));
  const pickIn = easeOut(progress(t, HOOK + SLOT * 1.2, 500));
  const outroIn = easeOut(progress(t, listEnd + 250, 600));
  const lineIn = easeOut(progress(t, listEnd + 650, 500));
  const ctaIn = easeOut(progress(t, listEnd + 1100, 500));

  const slot = Math.min(Math.floor((t - HOOK) / SLOT), slots - 1);
  const slotT = t - HOOK - slot * SLOT;
  const benchSlot = slot >= lines.length;
  const currentLine = slot >= 0 && !benchSlot ? lines[slot] : null;
  const tickerIn = easeOut(clamp(slotT / 350));
  const tickerOut = slot < slots - 1 ? easeIn(clamp((slotT - (SLOT - 280)) / 280)) : 0;

  return (
    <CardFrame format={format} brand={brand} tag={data.tag}>
      <div className="relative min-h-0 flex-1">
        {/* Overall progress */}
        <div className="absolute inset-x-0 top-0 h-[6px] overflow-hidden rounded-full bg-fm-line">
          <div className="h-full rounded-full bg-fm-accent" style={{ width: `${clamp(t / duration) * 100}%` }} />
        </div>

        {/* 1. Hook */}
        {hookOut < 1 ? (
          <div
            className="absolute inset-0 flex flex-col justify-center"
            style={motion(hookIn * (1 - hookOut), 0, (1 - hookIn) * 60 - hookOut * 80)}
          >
            <span className="fm-label mb-8 flex items-center gap-4 text-[30px] text-fm-accent">
              <span className="h-[4px] w-[64px] rounded-full bg-fm-accent" />
              İlk 11 · {data.formation}
            </span>
            <h1 className="fm-display text-[112px]">{data.title}</h1>
            {data.subtitle ? (
              <p className="mt-8 flex items-center gap-4 text-[38px] leading-[1.3] text-fm-muted">
                <Flag code={data.teamNation} className="h-[0.75em]" />
                {data.subtitle}
              </p>
            ) : null}
            {data.teaser ? (
              <span
                className="mt-[48px] self-start rounded-full border-2 border-fm-accent px-[32px] py-[14px] text-[40px] font-bold text-fm-accent"
                style={motion(teaserIn, 0, (1 - teaserIn) * 24, 0.9 + 0.1 * teaserIn)}
              >
                {data.teaser}
              </span>
            ) : null}
          </div>
        ) : null}

        {/* 2. Pitch filling up */}
        {bodyIn > 0 && bodyOut < 1 ? (
          <div className="absolute inset-0 flex flex-col pt-[40px]" style={motion(bodyIn * (1 - bodyOut))}>
            <div className="flex items-end justify-between gap-8">
              <h2 className="fm-display min-w-0 text-[52px]">{data.title}</h2>
              <span className="fm-display shrink-0 text-[52px] tracking-normal text-fm-accent">{data.formation}</span>
            </div>

            <div className="fm-pitch relative mt-[32px] min-h-0 flex-1 overflow-hidden rounded-[32px] border border-fm-line">
              <PitchLines wide={false} />
              {currentLine ? (
                <div
                  className="absolute inset-x-0 h-[150px] -translate-y-1/2 bg-fm-accent/10"
                  style={{
                    top: `${lineTop(slot, lines.length)}%`,
                    opacity: tickerIn * (1 - tickerOut),
                  }}
                />
              ) : null}
              {lines.flatMap((line, lineIndex) =>
                line.players.map((index, order) => {
                  const player = data.players[index];
                  const spot = spots[index];
                  const pop = easeOut(progress(t, popTime(lineIndex, order, line.players.length), 320));
                  if (pop <= 0) return null;
                  // A small overshoot so each player lands with a bounce.
                  const scale = 0.4 + 0.6 * pop + Math.sin(pop * Math.PI) * 0.12;
                  return (
                    <div
                      key={index}
                      className="absolute flex w-[250px] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                      style={{ left: `${spot.lateral * 100}%`, top: `${lineTop(lineIndex, lines.length)}%` }}
                    >
                      <div className="flex flex-col items-center" style={motion(pop, 0, (1 - pop) * 30, scale)}>
                        <span className="fm-display grid size-[104px] place-items-center rounded-full bg-fm-accent text-[40px] tracking-normal text-fm-on-accent shadow-[0_10px_30px_rgb(0_0_0/0.4)] ring-4 ring-fm-bg/60">
                          {player.number}
                        </span>
                        <span className="mt-[10px] max-w-full truncate rounded-full bg-fm-bg/85 px-[18px] py-[6px] text-[29px] font-semibold">
                          {player.name}
                        </span>
                      </div>
                    </div>
                  );
                }),
              )}
            </div>

            {/* Ticker: the line being filled, then bench and coach */}
            <div className="relative mt-[28px] h-[150px] shrink-0">
              {slot >= 0 ? (
                <div
                  className="absolute inset-0 flex flex-col justify-center rounded-[28px] border-2 border-fm-accent bg-fm-surface px-[36px]"
                  style={motion(tickerIn * (1 - tickerOut), (1 - tickerIn) * 120 - tickerOut * 120)}
                >
                  {benchSlot ? (
                    <div className="flex items-center gap-[32px]">
                      <div className="min-w-0 flex-1">
                        <span className="fm-label text-[22px] text-fm-accent">{data.benchLabel}</span>
                        <p className="mt-[8px] line-clamp-2 text-[27px] leading-[1.3] font-semibold">
                          {data.bench.join(" · ")}
                        </p>
                      </div>
                      {data.coach ? (
                        <div className="shrink-0 border-l border-fm-line pl-[32px] text-right">
                          <span className="fm-label text-[22px] text-fm-accent">{data.coachLabel}</span>
                          <p className="mt-[8px] text-[34px] font-bold">{data.coach}</p>
                        </div>
                      ) : null}
                    </div>
                  ) : currentLine ? (
                    <div className="flex items-center gap-[28px]">
                      <span className="fm-display text-[88px] leading-none tracking-normal text-fm-accent tabular-nums">
                        {String(slot + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <span className="fm-label text-[22px] text-fm-muted">
                          {currentLine.label} · {currentLine.players.length} oyuncu
                        </span>
                        <p className="mt-[6px] line-clamp-2 text-[30px] leading-[1.25] font-bold">
                          {currentLine.players.map((i) => data.players[i].name).join(" · ")}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {data.pickPrompt ? (
              <p
                className="flex items-center gap-[16px] pt-[24px] text-[30px] font-semibold text-fm-accent"
                style={motion(pickIn, 0, (1 - pickIn) * 20)}
              >
                <span className="size-[14px] shrink-0 rounded-full bg-fm-accent" />
                {data.pickPrompt}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* 3. Question */}
        {outroIn > 0 ? (
          <div className="absolute inset-0 flex flex-col justify-center" style={motion(outroIn, 0, (1 - outroIn) * 60)}>
            <span className="fm-label mb-8 flex items-center gap-4 text-[30px] text-fm-accent">
              <span className="h-[4px] w-[64px] rounded-full bg-fm-accent" />
              Senin sıran
            </span>
            <h2 className="fm-display text-[96px]">{data.outroTitle}</h2>
            {data.outroLine ? (
              <p className="mt-[36px] text-[42px] leading-[1.3] text-fm-muted" style={motion(lineIn, 0, (1 - lineIn) * 24)}>
                {data.outroLine}
              </p>
            ) : null}
            <span
              className="mt-[56px] self-start rounded-full bg-fm-accent px-[40px] py-[20px] text-[44px] font-bold text-fm-on-accent"
              style={motion(ctaIn, 0, (1 - ctaIn) * 30, 0.9 + 0.1 * ctaIn)}
            >
              {data.outroCta}
            </span>
          </div>
        ) : null}
      </div>
    </CardFrame>
  );
}
