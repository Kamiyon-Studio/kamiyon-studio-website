"use client";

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
  caseStudies: CaseStudy[];
};

export function PortfolioListing({ caseStudies }: PortfolioListingProps) {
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
        title={<>Our <span className="hand">portfolio.</span></>}
        ariaLabel="Portfolio"
        illustration="album"
        description="Explore original games and client projects, from educational word puzzles to branded arcade games."
      >
        <Link href="/games" className="studio-link mt-4">
          <Gamepad2 aria-hidden size={19} /> Find a game to play
        </Link>
      </PageOpeningHero>
      <section className="studio-shelf pt-4 pb-16 md:pb-24">
        <Container>
          {availableServices.length > 1 ? (
            <div className="mt-8">
              <ServiceFilter
                services={availableServices}
                activeService={activeService}
                onSelect={setActiveService}
              />
            </div>
          ) : null}

          {filteredCaseStudies.length > 0 ? (
            <div className="mt-10 grid gap-x-9 gap-y-14 sm:grid-cols-2">
              {filteredCaseStudies.map((caseStudy) => (
                <ProjectCard key={caseStudy.slug.current} caseStudy={caseStudy} />
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                message={
                  caseStudies.length > 0
                    ? "No projects match this filter yet."
                    : "Projects coming soon."
                }
                backHref="/"
                backLabel="Back to home"
              />
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
