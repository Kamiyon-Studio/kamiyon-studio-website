import type { Metadata } from "next";
import { GameChapters } from "@/components/sections/GameChapters";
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
      <header className="studio-page-intro studio-wrap games-intro">
        <h1 className="studio-page-title">Our <span className="hand">games.</span></h1>
        <p className="studio-lead mt-6">
          Pick a game from Kamiyon Studio or join Chainy’s first adventure with Cryptita Plays.
        </p>
      </header>
      <div className="book-paper">
        <GameChapters projects={projects} />
      </div>
    </>
  );
}
