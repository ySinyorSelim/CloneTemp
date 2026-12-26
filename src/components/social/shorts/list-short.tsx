import { cn } from "@/lib/utils";
import { CardFrame, Flag, StarValue } from "../frame";
import { getFormat } from "../formats";
import type { Brand } from "../types";
import { clamp, easeIn, easeOut, motion, progress } from "./motion";

export type ShortItem = { name: string; nation?: string; detail?: string; value?: string };

export type ListShortData = {
  tag: string;
  title: string;
  subtitle?: string;
  items: ShortItem[];
  /** "ascending" shows 1 → N (build-up lists), "countdown" shows N → 1 (rankings). */
  order?: "ascending" | "countdown";
  /** Curiosity line under the hook title, e.g. "Sona doğru zorlaşıyor 👀". */
  teaser?: string;
  /** Shown under the list while it plays, asking the viewer to pick one. */
  pickPrompt?: string;
  outroTitle: string;
  /** Second line of the question, the part that starts the argument. */
  outroLine?: string;
  outroCta: string;
};

/** Timeline, in milliseconds. */
const HOOK = 2400;
const SLOT = 2000;
const OUTRO = 4000;

export function listShortDuration(data: ListShortData): number {
  return HOOK + data.items.length * SLOT + OUTRO;
}

/** Section lengths in seconds, so the soundtrack can put a downbeat on every item change. */
export function listShortTimeline(data: ListShortData) {
  return { hook: HOOK / 1000, slot: SLOT / 1000, count: data.items.length, outro: OUTRO / 1000 };
}

/**
 * Vertical (9:16) list video for Reels and Shorts, drawn for a given time `t`.
 * Hook title → items one by one in a spotlight, collecting into a list → question.
 * The story frame keeps text out of the areas the apps cover with their own UI.
 */
export function ListShort({ data, brand, t }: { data: ListShortData; brand: Brand; t: number }) {
  const format = getFormat("ig-story");
  const total = data.items.length;
  // Long lists get a smaller spotlight and tighter rows so every row and the prompt fit.
  const dense = total > 8;
  const longestWord = Math.max(...data.title.split(/\s+/).map((w) => w.length), 1);
  const hookSize = longestWord <= 9 ? "text-[112px]" : longestWord <= 12 ? "text-[92px]" : "text-[78px]";
  const sequence = data.items
    .map((item, index) => ({ item, rank: index + 1 }))
    .sort((a, b) => (data.order === "countdown" ? b.rank - a.rank : a.rank - b.rank));
  const listEnd = HOOK + total * SLOT;
  const duration = listEnd + OUTRO;

  // Hook: big title in, then out.
  // The hook title is on screen from the first frame: that frame is the cover in the Shorts feed.
  const hookIn = 1;
  const hookOut = easeIn(progress(t, HOOK - 450, 400));
  const teaserIn = easeOut(progress(t, 700, 450));
  // Compact header and list area.
  const bodyIn = easeOut(progress(t, HOOK - 150, 450));
  const bodyOut = easeIn(progress(t, listEnd - 100, 450));
  const pickIn = easeOut(progress(t, HOOK + SLOT * 1.2, 500));
  // Outro.
  const outroIn = easeOut(progress(t, listEnd + 250, 600));
  const lineIn = easeOut(progress(t, listEnd + 650, 500));
  const ctaIn = easeOut(progress(t, listEnd + 1100, 500));

  const slot = Math.floor((t - HOOK) / SLOT);
  const slotT = t - HOOK - slot * SLOT;
  const current = slot >= 0 && slot < total ? sequence[slot] : null;
  const spotIn = easeOut(clamp(slotT / 380));
  const spotOut = easeIn(clamp((slotT - (SLOT - 320)) / 320));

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
              {total} madde
            </span>
            <h1 className={cn("fm-display", hookSize)}>{data.title}</h1>
            {data.subtitle ? <p className="mt-8 text-[38px] leading-[1.3] text-fm-muted">{data.subtitle}</p> : null}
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

        {/* 2. Spotlight + growing list */}
        {bodyIn > 0 && bodyOut < 1 ? (
          <div className="absolute inset-0 flex flex-col pt-[40px]" style={motion(bodyIn * (1 - bodyOut))}>
            <h2 className="fm-display text-[52px]">{data.title}</h2>

            <div className={cn("relative mt-[36px] shrink-0", dense ? "h-[340px]" : "h-[400px]")}>
              {current ? (
                <div
                  className="absolute inset-0 flex flex-col justify-center rounded-[36px] border-2 border-fm-accent bg-fm-surface px-[52px]"
                  style={motion(spotIn * (1 - spotOut), (1 - spotIn) * 160 - spotOut * 160, 0, 0.94 + 0.06 * spotIn)}
                >
                  <div className="flex items-center justify-between gap-8">
                    <span className="fm-display text-[150px] leading-none tracking-normal text-fm-accent tabular-nums">
                      {String(current.rank).padStart(2, "0")}
                    </span>
                    {current.item.value ? (
                      <span className="rounded-full bg-fm-accent px-[28px] py-[12px] text-[46px] font-bold text-fm-on-accent">
                        <StarValue value={current.item.value} inherit />
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-[20px] flex items-center gap-[18px] text-[64px] leading-[1.1] font-bold">
                    <Flag code={current.item.nation} className="h-[0.65em]" />
                    {current.item.name}
                  </p>
                  {current.item.detail ? (
                    <p className="mt-[14px] text-[38px] leading-[1.25] text-fm-muted">{current.item.detail}</p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <ol className={cn("flex flex-col", dense ? "mt-[24px] gap-[9px]" : "mt-[32px] gap-[12px]")}>
              {sequence.map(({ item, rank }, index) => {
                // A row joins the list once its spotlight is half way through.
                const rowIn = easeOut(progress(t, HOOK + index * SLOT + SLOT * 0.55, 350));
                if (rowIn <= 0) return null;
                const active = index === slot;
                return (
                  <li
                    key={rank}
                    className={cn(
                      "flex items-center gap-[20px] rounded-[18px] border px-[24px] text-[30px]",
                      dense ? "h-[54px]" : "h-[60px]",
                      active ? "border-fm-accent bg-fm-surface" : "border-fm-line bg-fm-surface/60",
                    )}
                    style={motion(rowIn, 0, (1 - rowIn) * 24)}
                  >
                    <span
                      className={cn(
                        "fm-display w-[1.6em] text-[34px] tracking-normal tabular-nums",
                        active ? "text-fm-accent" : "text-fm-muted",
                      )}
                    >
                      {String(rank).padStart(2, "0")}
                    </span>
                    <Flag code={item.nation} className="h-[0.7em]" />
                    <span className="min-w-0 flex-1 truncate font-semibold">{item.name}</span>
                    {item.value ? (
                      <span className="shrink-0 text-[26px] text-fm-muted">
                        <StarValue value={item.value} />
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>

            {data.pickPrompt ? (
              <p
                className="mt-auto flex items-center gap-[16px] pt-[24px] text-[30px] font-semibold text-fm-accent"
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
