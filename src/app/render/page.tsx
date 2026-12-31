import type { Metadata } from "next";
import { RenderLoader } from "@/components/social/render-loader";

export const metadata: Metadata = {
  title: "FM Paylaşım Üretici",
  robots: { index: false },
};

export default function RenderPage() {
  return <RenderLoader />;
}
