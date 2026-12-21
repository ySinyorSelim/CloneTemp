import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { CardFrame, Flag, StarValue } from "../frame";
import { getFormat } from "../formats";
import type { Brand } from "../types";

export type ShortItem = { name: string; nation?: string; detail?: string; value?: string };

export type ListShortData = {
  tag: string;
  title: string;
  subtitle?: string;
  items: ShortItem[];
  /** "ascending" shows 1 → N (build-up lists), "countdown" shows N → 1 (rankings). */
  order?: "ascending" | "countdown";
  outroTitle: string;
  outroCta: string;
};

/** Timeline, in milliseconds. */
const HOOK = 2400;
const SLOT = 2000;
const OUTRO = 3400;

export function listShortDuration(data: ListShortData): number {
  return HOOK + data.items.length * SLOT + OUTRO;
}

/** Section lengths in seconds, so the soundtrack can put a downbeat on every item change. */
export function listShortTimeline(data: ListShortData) {
  return { hook: HOOK / 1000, slot: SLOT / 1000, count: data.items.length, outro: OUTRO / 1000 };
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const progress = (t: number, start: number, length: number) => clamp((t - start) / length);
const easeOut = (v: number) => 1 - (1 - v) ** 3;
const easeIn = (v: number) => v ** 3;

/** Animated values change every frame, so they are the one place inline styles are used. */
function motion(opacity: number, x = 0, y = 0, scale = 1): CSSProperties {
  return { opacity, transform: `translate(${x}px, ${y}px) scale(${scale})` };
}

/**
 * Vertical (9:16) list video for Reels and Shorts, drawn for a given time `t`.
 * Hook title → items one by one in a spotlight, collecting into a list → question.
 * The story frame keeps text out of the areas the apps cover with their own UI.
 */
export function ListShort({ data, brand, t }: { data: ListShortData; brand: Brand; t: number }) {
  const format = getFormat("ig-story");
  const total = data.items.length;
  const sequence = data.items
    .map((item, index) => ({ item, rank: index + 1 }))
    .sort((a, b) => (data.order === "countdown" ? b.rank - a.rank : a.rank - b.rank));
  const listEnd = HOOK + total * SLOT;
  const duration = listEnd + OUTRO;

  // Hook: big title in, then out.
  const hookIn = easeOut(progress(t, 150, 650));
  const hookOut = easeIn(progress(t, HOOK - 450, 400));
  // Compact header and list area.
  const bodyIn = easeOut(progress(t, HOOK - 150, 450));
  const bodyOut = easeIn(progress(t, listEnd - 100, 450));
  // Outro.
  const outroIn = easeOut(progress(t, listEnd + 250, 600));
  const ctaIn = easeOut(progress(t, listEnd + 900, 500));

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
            <h1 className="fm-display text-[112px]">{data.title}</h1>
            {data.subtitle ? <p className="mt-8 text-[38px] leading-[1.3] text-fm-muted">{data.subtitle}</p> : null}
          </div>
        ) : null}

        {/* 2. Spotlight + growing list */}
        {bodyIn > 0 && bodyOut < 1 ? (
          <div className="absolute inset-0 flex flex-col pt-[40px]" style={motion(bodyIn * (1 - bodyOut))}>
            <h2 className="fm-display text-[52px]">{data.title}</h2>

            <div className="relative mt-[36px] h-[400px] shrink-0">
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

            <ol className="mt-[32px] flex flex-col gap-[12px]">
              {sequence.map(({ item, rank }, index) => {
                // A row joins the list once its spotlight is half way through.
                const rowIn = easeOut(progress(t, HOOK + index * SLOT + SLOT * 0.55, 350));
                if (rowIn <= 0) return null;
                const active = index === slot;
                return (
                  <li
                    key={rank}
                    className={cn(
                      "flex h-[60px] items-center gap-[20px] rounded-[18px] border px-[24px] text-[30px]",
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
          </div>
        ) : null}

        {/* 3. Question */}
        {outroIn > 0 ? (
          <div className="absolute inset-0 flex flex-col justify-center" style={motion(outroIn, 0, (1 - outroIn) * 60)}>
            <span className="fm-label mb-8 flex items-center gap-4 text-[30px] text-fm-accent">
              <span className="h-[4px] w-[64px] rounded-full bg-fm-accent" />
              Senin sıran
            </span>
            <h2 className="fm-display text-[104px]">{data.outroTitle}</h2>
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
