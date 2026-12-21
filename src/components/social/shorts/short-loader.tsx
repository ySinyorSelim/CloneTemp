"use client";

import dynamic from "next/dynamic";

/** The short stage reads localStorage on mount, so it is client-only. */
export const ShortLoader = dynamic(() => import("./short-stage").then((m) => m.ShortStage), {
  ssr: false,
});
