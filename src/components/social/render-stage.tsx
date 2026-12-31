"use client";

import { useEffect, useState } from "react";
import { DEFAULT_BRAND, FORMATS } from "./formats";
import { TEMPLATES } from "./templates";
import type { Brand, DataRecord } from "./types";

/** Where `scripts/render-posts.mjs` puts the post before the page loads. */
const STORAGE_KEY = "fm-render-post";

type Post = { template: string; data?: DataRecord; brand?: Partial<Brand> };

function readPost(): Post | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Post) : null;
  } catch {
    return null;
  }
}

/**
 * Renders one post at native pixel size in every format, with no studio UI,
 * so a headless browser can screenshot each `[data-render-format]` element.
 */
export function RenderStage() {
  const [post, setPost] = useState<Post | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // localStorage only exists in the browser, so the post is read after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPost(readPost());
    void document.fonts.ready.then(() => setReady(true));
  }, []);

  const template = post ? TEMPLATES.find((t) => t.id === post.template) : undefined;
  if (!post || !template) {
    return <p data-render-error className="p-6 text-sm">Gösterilecek paylaşım bulunamadı.</p>;
  }

  const data = { ...template.defaults, ...post.data };
  const brand = { ...DEFAULT_BRAND, ...post.brand };

  return (
    <div data-render-ready={ready ? "" : undefined} className="flex flex-col items-start gap-10 bg-black p-10">
      {FORMATS.map((format) => (
        <div key={format.id} data-render-format={format.id}>
          {template.render({ data, format, brand })}
        </div>
      ))}
    </div>
  );
}
