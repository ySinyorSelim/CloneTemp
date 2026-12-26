import { cn } from "@/lib/utils";
import { CardFrame } from "../frame";
import { getFormat } from "../formats";
import type { Brand } from "../types";
import { clamp, easeIn, easeOut, motion, progress } from "./motion";

export type StepCard = {
  /** "1", "2"… for tips, "A", "B"… for polls. */
  mark: string;
  title: string;
  detail?: string;
};

export type StepsShortData = {
  tag: string;
  title: string;
  subtitle?: string;
  cards: StepCard[];
  /** Word under the hook count, e.g. "adım" or "seçenek". */
  unit: string;
  /** How long each card stays on screen; tips need longer than poll options. */
  slotMs?: number;
  teaser?: string;
  pickPrompt?: string;
  outroTitle: string;
  outroLine?: string;
  outroCta: string;
};

const HOOK = 2400;
const DEFAULT_SLOT = 2800;
const OUTRO = 4000;

const slotOf = (data: StepsShortData) => data.slotMs ?? DEFAULT_SLOT;

export function stepsShortDuration(data: StepsShortData): number {
  return HOOK + data.cards.length * slotOf(data) + OUTRO;
}

/** Section lengths in seconds, so the soundtrack can put a downbeat on every card change. */
export function stepsShortTimeline(data: StepsShortData) {
  return { hook: HOOK / 1000, slot: slotOf(data) / 1000, count: data.cards.length, outro: OUTRO / 1000 };
}

/**
 * Vertical video for tips and polls: hook title, then each step or option as a large
 * card that slides in and joins a stack below, then the question.
 */
export function StepsShort({ data, brand, t }: { data: StepsShortData; brand: Brand; t: number }) {
  const format = getFormat("ig-story");
  const slotMs = slotOf(data);
  const total = data.cards.length;
  const listEnd = HOOK + total * slotMs;
  const duration = listEnd + OUTRO;
  const longestWord = Math.max(...data.title.split(/\s+/).map((w) => w.length), 1);
  const hookSize = longestWord <= 9 ? "text-[112px]" : longestWord <= 12 ? "text-[92px]" : "text-[78px]";

  // The hook title is on screen from the first frame: that frame is the cover in the Shorts feed.
  const hookIn = 1;
  const hookOut = easeIn(progress(t, HOOK - 450, 400));
  const teaserIn = easeOut(progress(t, 700, 450));
  const bodyIn = easeOut(progress(t, HOOK - 150, 450));
  const bodyOut = easeIn(progress(t, listEnd - 100, 450));
  const pickIn = easeOut(progress(t, HOOK + slotMs * 1.2, 500));
  const outroIn = easeOut(progress(t, listEnd + 250, 600));
  const lineIn = easeOut(progress(t, listEnd + 650, 500));
  const ctaIn = easeOut(progress(t, listEnd + 1100, 500));

  const slot = Math.floor((t - HOOK) / slotMs);
  const slotT = t - HOOK - slot * slotMs;
  const current = slot >= 0 && slot < total ? data.cards[slot] : null;
  const spotIn = easeOut(clamp(slotT / 380));
  const spotOut = easeIn(clamp((slotT - (slotMs - 320)) / 320));

  return (
    <CardFrame format={format} brand={brand} tag={data.tag}>
      <div className="relative min-h-0 flex-1">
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
              {total} {data.unit}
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

        {/* 2. Current card + stack of the ones already shown */}
        {bodyIn > 0 && bodyOut < 1 ? (
          <div className="absolute inset-0 flex flex-col pt-[40px]" style={motion(bodyIn * (1 - bodyOut))}>
            <h2 className="fm-display text-[52px]">{data.title}</h2>

            <div className="relative mt-[36px] h-[520px] shrink-0">
              {current ? (
                <div
                  className="absolute inset-0 flex flex-col justify-center gap-[28px] rounded-[36px] border-2 border-fm-accent bg-fm-surface px-[52px]"
                  style={motion(spotIn * (1 - spotOut), (1 - spotIn) * 160 - spotOut * 160, 0, 0.94 + 0.06 * spotIn)}
                >
                  <span className="fm-display flex size-[120px] items-center justify-center rounded-[28px] bg-fm-accent text-[76px] leading-none tracking-normal text-fm-on-accent">
                    {current.mark}
                  </span>
                  <p className="text-[54px] leading-[1.2] font-bold">{current.title}</p>
                  {current.detail ? (
                    <p className="text-[40px] leading-[1.25] text-fm-muted">{current.detail}</p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <ol className="mt-[32px] flex flex-col gap-[12px]">
              {data.cards.map((card, index) => {
                const rowIn = easeOut(progress(t, HOOK + index * slotMs + slotMs * 0.55, 350));
                if (rowIn <= 0) return null;
                const active = index === slot;
                return (
                  <li
                    key={card.mark}
                    className={cn(
                      "flex h-[64px] items-center gap-[20px] rounded-[18px] border px-[24px] text-[30px]",
                      active ? "border-fm-accent bg-fm-surface" : "border-fm-line bg-fm-surface/60",
                    )}
                    style={motion(rowIn, 0, (1 - rowIn) * 24)}
                  >
                    <span
                      className={cn(
                        "fm-display w-[1.4em] text-[34px] tracking-normal",
                        active ? "text-fm-accent" : "text-fm-muted",
                      )}
                    >
                      {card.mark}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold">{card.title}</span>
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
