"use client";

import {resolveCards, type PageCard} from "@/lib/cms/page-cards";
import {listingDefaults} from "@/lib/cms/page-copy";
import {externalTarget} from "@/lib/cms/editor-link";
import type { CmsImage } from "@/lib/cms/types";
import {OpeningImage} from "./OpeningImage";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { ServiceFilter } from "@/components/ui/ServiceFilter";
import type { CaseStudy } from "@/lib/cms/types";
import {
  filterPortfolioByService,
  getAvailableServices,
  type PortfolioServiceFilterValue,
} from "@/lib/portfolio/filter-by-service";
import { EmptyState } from "./EmptyState";
import { PageOpeningHero } from "./PageOpeningHero";

type PortfolioListingProps = {
  page?: typeof listingDefaults.portfolioPage & {illustration?:CmsImage; cards?: PageCard[];};
  caseStudies: CaseStudy[];
};

export function PortfolioListing({ page = listingDefaults.portfolioPage, caseStudies: allProjects }: PortfolioListingProps) {
  const cards = useMemo(() => page.cards ? resolveCards(page.cards, allProjects) : undefined, [page.cards, allProjects]);
  const caseStudies = useMemo(() => cards?.flatMap(({project}) => project ? [project] : []) ?? allProjects, [cards, allProjects]);
  const availableServices = useMemo(
    () => getAvailableServices(caseStudies),
    [caseStudies]
  );
  const [activeService, setActiveService] =
    useState<PortfolioServiceFilterValue>("all");
  const filteredCaseStudies = useMemo(
    () => filterPortfolioByService(caseStudies, activeService),
    [caseStudies, activeService]
  );

  return (
    <>
      <PageOpeningHero
        id="portfolio-hero"
        title={<>{page.title} <span className="hand">{page.accent}</span></>}
        ariaLabel="Portfolio"
        illustration={page.illustration ? <OpeningImage image={page.illustration}/> : "album"}
        description={page.description}
      >
        <Link href={page.action.href} {...externalTarget(page.action.href)} className="studio-link mt-4">
          <Gamepad2 aria-hidden size={19} /> {page.action.label}
        </Link>
      </PageOpeningHero>
      <section className="studio-shelf pb-16 md:pb-24" aria-label="Case studies">
        <Container className="space-y-10">
          {availableServices.length > 1 ? (
            <ServiceFilter
              services={availableServices}
              activeService={activeService}
              onSelect={setActiveService}
            />
          ) : null}

          {filteredCaseStudies.length > 0 ? (
            <div className="grid gap-x-9 gap-y-12 sm:grid-cols-2">
              {filteredCaseStudies.map((caseStudy) => (
                <ProjectCard key={caseStudy.slug.current} caseStudy={caseStudy} card={cards?.find(item=>item.project === caseStudy)?.card} viewLabel={page.viewProject} />
              ))}
            </div>
          ) : (
            <EmptyState
              message={
                caseStudies.length > 0
                  ? page.noMatches
                  : page.empty
              }
              backHref={page.back.href}
              backLabel={page.back.label}
            />
          )}
        </Container>
      </section>
    </>
  );
}
