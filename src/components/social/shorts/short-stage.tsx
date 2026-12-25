"use client";

import { useEffect, useState } from "react";
import { DEFAULT_BRAND } from "../formats";
import type { Brand } from "../types";
import { LineupShort, lineupShortDuration, lineupShortTimeline, type LineupShortData } from "./lineup-short";
import { ListShort, listShortDuration, listShortTimeline, type ListShortData } from "./list-short";
import { StepsShort, stepsShortDuration, stepsShortTimeline, type StepsShortData } from "./steps-short";

/** Where `scripts/render-short.mjs` puts the short before the page loads. */
const STORAGE_KEY = "fm-render-short";

/** `kind` picks the video: a ranked list, a starting XI filling the pitch, or tip steps / poll options. */
type ShortPost =
  | { kind?: "list"; data: ListShortData; brand?: Partial<Brand> }
  | { kind: "lineup"; data: LineupShortData; brand?: Partial<Brand> }
  | { kind: "steps"; data: StepsShortData; brand?: Partial<Brand> };

function shortVideo(short: ShortPost, brand: Brand, time: number) {
  if (short.kind === "lineup") {
    return {
      duration: lineupShortDuration(short.data),
      timeline: lineupShortTimeline(short.data),
      frame: <LineupShort data={short.data} brand={brand} t={time} />,
    };
  }
  if (short.kind === "steps") {
    return {
      duration: stepsShortDuration(short.data),
      timeline: stepsShortTimeline(short.data),
      frame: <StepsShort data={short.data} brand={brand} t={time} />,
    };
  }
  return {
    duration: listShortDuration(short.data),
    timeline: listShortTimeline(short.data),
    frame: <ListShort data={short.data} brand={brand} t={time} />,
  };
}

declare global {
  interface Window {
    /** Called by the render script to draw the frame at `ms`. */
    fmShortSeek?: (ms: number) => void;
  }
}

function readShort(): ShortPost | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ShortPost) : null;
  } catch {
    return null;
  }
}

/**
 * Draws a vertical video one frame at a time. The render script seeks with
 * `window.fmShortSeek(ms)`, waits for `[data-short-frame="<ms>"]`, then screenshots.
 */
export function ShortStage() {
  const [short, setShort] = useState<ShortPost | null>(null);
  const [ready, setReady] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    // localStorage only exists in the browser, so the post is read after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShort(readShort());
    window.fmShortSeek = (ms: number) => setTime(ms);
    void document.fonts.ready.then(() => setReady(true));
    return () => {
      delete window.fmShortSeek;
    };
  }, []);

  if (!short) {
    return <p data-render-error className="p-6 text-sm">Gösterilecek video bulunamadı.</p>;
  }

  const video = shortVideo(short, { ...DEFAULT_BRAND, ...short.brand }, time);
  return (
    <div
      data-render-ready={ready ? "" : undefined}
      data-short-duration={video.duration}
      data-short-timeline={JSON.stringify(video.timeline)}
      className="inline-block bg-black"
    >
      <div data-short-frame={time} className="w-fit">
        {video.frame}
      </div>
    </div>
  );
}
