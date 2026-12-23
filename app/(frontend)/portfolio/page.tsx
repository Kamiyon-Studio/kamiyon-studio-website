import type { Metadata } from "next";

import { PortfolioListing } from "@/components/sections/PortfolioListing";
import { demoPortfolio, resolveWithFallback } from "@/lib/cms/fallbacks";
import { getPortfolioItems } from "@/lib/cms/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Portfolio",
  description:
    "Explore Kamiyon Studio’s original games and client projects, with gameplay, design decisions, credits and playable builds.",
  path: "/portfolio",
});

export default async function PortfolioPage() {
  const portfolioItems = resolveWithFallback(
    await getPortfolioItems(),
    demoPortfolio
  );

  return <PortfolioListing caseStudies={portfolioItems} />;
}
