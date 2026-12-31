import type { Metadata } from "next";
import { ShortLoader } from "@/components/social/shorts/short-loader";

export const metadata: Metadata = {
  title: "FM Video Üretici",
  robots: { index: false },
};

export default function ShortPage() {
  return <ShortLoader />;
}
