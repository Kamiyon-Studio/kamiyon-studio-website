import type { Metadata } from "next";
import { GameChapters } from "@/components/sections/GameChapters";
import { PageOpeningHero } from "@/components/sections/PageOpeningHero";
import { demoPortfolio, resolveWithFallback } from "@/lib/cms/fallbacks";
import { getPortfolioItems } from "@/lib/cms/queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Our games",
  description:
    "Play Kamiyon Studio originals in your browser, download a Windows game or join the Chainy Android beta with Cryptita Plays.",
  path: "/games",
});

export default async function GamesPage() {
  const projects = resolveWithFallback(await getPortfolioItems(), demoPortfolio);

  return (
    <>
      <PageOpeningHero
        id="games-hero"
        title={<>Our <span className="hand">games.</span></>}
        ariaLabel="Our games"
        illustration="handheld"
        description="Play a Kamiyon original or join Chainy’s first adventure with Cryptita Plays."
      />
      <div className="book-paper">
        <GameChapters projects={projects} />
      </div>
    </>
  );
}
