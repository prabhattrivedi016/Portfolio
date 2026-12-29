import type { Metadata } from "next";
import { LivePortfolio } from "@/components/portfolio/live-portfolio";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <LivePortfolio />;
}
