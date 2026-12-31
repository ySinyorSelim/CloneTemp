import type { CSSProperties } from "react";

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const progress = (t: number, start: number, length: number) => clamp((t - start) / length);
export const easeOut = (v: number) => 1 - (1 - v) ** 3;
export const easeIn = (v: number) => v ** 3;

/** Animated values change every frame, so they are the one place inline styles are used. */
export function motion(opacity: number, x = 0, y = 0, scale = 1): CSSProperties {
  return { opacity, transform: `translate(${x}px, ${y}px) scale(${scale})` };
}
