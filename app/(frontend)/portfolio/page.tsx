import type { Metadata } from "next";

import { PortfolioListing } from "@/components/sections/PortfolioListing";
import { demoPortfolio, resolveWithFallback } from "@/lib/cms/fallbacks";
import { getPortfolioItems } from "@/lib/cms/queries";
import { buildSitePageMetadata } from "@/lib/site-settings/metadata";
import { getListingPage } from "@/lib/cms/listing-page";

export async function generateMetadata(): Promise<Metadata> {
  const {seo} = await getListingPage("portfolioPage");
  return buildSitePageMetadata({...seo, path: "/portfolio"});
}

export default async function PortfolioPage() {
  const page = await getListingPage("portfolioPage");
  const portfolioItems = resolveWithFallback(
    await getPortfolioItems(),
    demoPortfolio
  );

  return <PortfolioListing page={page} caseStudies={portfolioItems} />;
}
