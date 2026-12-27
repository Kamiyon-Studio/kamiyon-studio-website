import { OpeningImage } from "@/components/sections/OpeningImage";
import type { Metadata } from "next";
import { GameChapters } from "@/components/sections/GameChapters";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import { demoPortfolio, resolveWithFallback } from "@/lib/cms/fallbacks";
import { getPortfolioItems } from "@/lib/cms/queries";
import { buildSitePageMetadata } from "@/lib/site-settings/metadata";
import { getListingPage } from "@/lib/cms/listing-page";

export async function generateMetadata(): Promise<Metadata> {
  const {seo} = await getListingPage("gamesPage");
  return buildSitePageMetadata({...seo, path: "/games"});
}

export default async function GamesPage() {
  const page = await getListingPage("gamesPage");
  const projects = resolveWithFallback(await getPortfolioItems(), demoPortfolio);

  return (
    <>
      <PageOpeningHero
        id="games-hero"
        title={<>{page.title} <span className="hand">{page.accent}</span></>}
        ariaLabel="Our games"
        illustration={page.illustration ? <OpeningImage image={page.illustration}/> : "handheld"}
        description={page.description}
      />
      <div className="book-paper">
        <GameChapters projects={projects} cards={page.cards} action={page.action} />
      </div>
    </>
  );
}
