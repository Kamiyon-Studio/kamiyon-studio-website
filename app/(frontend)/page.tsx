import { HeroBrand } from "@/components/sections/HeroBrand";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { ITCH_URL } from "@/lib/contact/channels";
import type { Metadata } from "next";

import { Hero, selectHeroProject } from "@/components/sections/Hero";
import { PartnersMarquee } from "@/components/sections/PartnersMarquee";
import { RecognitionAwards } from "@/components/sections/RecognitionAwards";
import {
  awardsFallback,
  homePageFallback,
  portfolioItemsFallback,
  resolveWithFallback,
  servicesFallback,
} from "@/lib/cms/fallbacks";
import { mapPartnerToMarqueeItem } from "@/lib/cms/mappers";
import {
  getAwards,
  getHomePage,
  getPartners,
  getPortfolioItems,
  getServices,
} from "@/lib/cms/queries";
import { PARTNER_PLACEHOLDERS } from "@/lib/home/partner-placeholders";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { HomePage } from "@/lib/cms/types";

async function getHomePageContent() {
  const homeCms = await getHomePage();

  if (homeCms === null) {
    // Missing singleton follows the explicit demo/production fallback policy.
    const [services, partners, awards, allPortfolioItems] = await Promise.all([
      getServices(),
      getPartners(),
      getAwards(),
      getPortfolioItems(),
    ]);

    const portfolioItems = resolveWithFallback(
      allPortfolioItems,
      portfolioItemsFallback,
    );

    return {
      home: resolveWithFallback(homeCms, homePageFallback) as HomePage,
      portfolioItems,
      services: resolveWithFallback(services, servicesFallback),
      awards: resolveWithFallback(awards, awardsFallback),
      partners: resolveWithFallback(
        partners?.map(mapPartnerToMarqueeItem) ?? null,
        PARTNER_PLACEHOLDERS,
      ),
    };
  }

  // CMS loaded singleton — named fields ONLY. Empty arrays stay empty.
  return {
    home: homeCms,
    portfolioItems: homeCms.portfolioItems,
    services: homeCms.services,
    awards: homeCms.awards.filter((award) => !award.isPlaceholder),
    partners: homeCms.partners.filter((partner) => !partner.isPlaceholder).map(mapPartnerToMarqueeItem),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { home } = await getHomePageContent();

  return buildPageMetadata({
    title: home.seo.title,
    description: home.seo.description,
    path: "/",
    ogImage: home.seo.ogImage,
    noIndex: home.seo.noIndex,
  });
}

export default async function Home() {
  const { portfolioItems, services, partners, awards } = await getHomePageContent();
  const heroProject = selectHeroProject(portfolioItems);
  const work = portfolioItems.filter(item => item !== heroProject)
    .sort((a,b) => Number(b.slug.current === "flappy-awie") - Number(a.slug.current === "flappy-awie"));
  // The organizer's 2025/26 result supersedes two inconsistent legacy entries.
  const verifiedAwards = awards.filter(item =>
    !(/game\s*jam\s*plus/i.test(item.organization ?? "") && /2025.*26/.test(item.organization ?? "")));
  if (heroProject?.slug.current === "vocabu-wildlife-edition") {
    verifiedAwards.unshift({ _type: "award", id: "vocabu-gjp-26", title: "Best Game Philippines",
      label: "VOCABU", organization: "GameJamPlus", year: "2025/26", order: 0, isPlaceholder: false });
  }
  return (
    <>
      <HeroBrand />
      <Hero project={heroProject} />
      <section id="home-projects" className="studio-band">
        <div className="studio-wrap">
          <div className="studio-split">
            <h2>Selected work</h2>
            <Link href="/portfolio" className="studio-link">Full portfolio <ArrowUpRight aria-hidden /></Link>
          </div>
          <div className="studio-work">
            {work.map(item => <ProjectCard key={item.slug.current} caseStudy={item} />)}
          </div>
          <a className="studio-link mt-6" href={ITCH_URL}>All games on itch.io <ArrowUpRight aria-hidden /></a>
        </div>
      </section>
      {services.length > 0 && (
        <section className="studio-wrap studio-services" id="home-services">
          <div>
            <h2>What we do</h2>
            <p className="studio-intro mt-5">From classroom games to brand identities, we work with your team from the first prototype through launch.</p>
            <Link className="studio-link mt-4" href="/about">Meet the studio <ArrowUpRight aria-hidden /></Link>
          </div>
          <div>
            {[...services].sort((a,b) => a.order - b.order).map(service => (
              <Link key={service.slug.current} href={`/services/${service.slug.current}`}>
                {service.title}<ArrowUpRight aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      )}
      {partners.length > 0 && <PartnersMarquee eyebrow="Studio partners" partners={partners} />}
      {verifiedAwards.length > 0 && <RecognitionAwards awards={verifiedAwards} />}
      <section id="home-contact" className="studio-band">
        <div className="studio-wrap studio-split">
          <h2>What are you making?</h2>
          <Link className="studio-button studio-button--primary" href="/contact">Start a project <ArrowUpRight aria-hidden /></Link>
        </div>
      </section>
    </>
  );
}
