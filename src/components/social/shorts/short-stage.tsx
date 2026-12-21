"use client";

import { useEffect, useState } from "react";
import { DEFAULT_BRAND } from "../formats";
import type { Brand } from "../types";
import { ListShort, listShortDuration, listShortTimeline, type ListShortData } from "./list-short";

/** Where `scripts/render-short.mjs` puts the short before the page loads. */
const STORAGE_KEY = "fm-render-short";

type ShortPost = { data: ListShortData; brand?: Partial<Brand> };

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

  const brand = { ...DEFAULT_BRAND, ...short.brand };
  return (
    <div
      data-render-ready={ready ? "" : undefined}
      data-short-duration={listShortDuration(short.data)}
      data-short-timeline={JSON.stringify(listShortTimeline(short.data))}
      className="inline-block bg-black"
    >
      <div data-short-frame={time} className="w-fit">
        <ListShort data={short.data} brand={brand} t={time} />
      </div>
    </div>
  );
}
