"use client";

import dynamic from "next/dynamic";

/** The render stage reads localStorage on mount, so it is client-only. */
export const RenderLoader = dynamic(() => import("./render-stage").then((m) => m.RenderStage), {
  ssr: false,
});
