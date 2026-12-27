import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ServicesHero } from "@/components/sections/ServicesHero";
import { ServiceHeading } from "@/components/sections/ServiceHeading";
import { ServicesListing } from "@/components/sections/ServicesListing";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { demoPortfolio, resolveWithFallback, servicesFallback } from "@/lib/cms/fallbacks";
import { getCmsImageUrl } from "@/lib/cms/image";
import { getPortfolioItems, getServices } from "@/lib/cms/queries";
import { getServicesPage } from "@/lib/cms/services-page";
import { buildSitePageMetadata as buildPageMetadata } from "@/lib/site-settings/metadata";
import { getServicePresentation } from "./service-content";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getServicesPage();
  return buildPageMetadata({ ...seo, path: "/services" });
}

export default async function ServicesPage() {
  const [page, publishedServices, projects] = await Promise.all([getServicesPage(), getServices(), getPortfolioItems()]);
  const services = resolveWithFallback(publishedServices, servicesFallback);
  const commission = resolveWithFallback(projects, demoPortfolio).find((item) =>
    item.projectType === "client-work" && !item.isPlaceholder &&
      (page.projectSlug === undefined || page.projectSlug === item.slug.current),
  );
  const cover = getCmsImageUrl(commission?.coverImage);

  return (
    <>
      <ServicesHero page={page} />
      <ServicesListing services={services.map(getServicePresentation)} emptyMessage={page.emptyMessage} />
      <section id="process" aria-labelledby="process-heading" className="studio-band">
        <Container>
          <div className={commission ? "mx-auto grid max-w-[68rem] items-center gap-12 lg:grid-cols-2 lg:gap-16" : "mx-auto max-w-2xl"}>
            <div>
              <h2 id="process-heading" className="text-4xl font-semibold md:text-5xl">
                <ServiceHeading text={page.processHeading} />
              </h2>
              <ol className="my-7 space-y-5 text-[var(--text-secondary)] leading-relaxed md:text-lg">
                {page.steps.map((step) => (
                  <li key={step._key}>
                    <strong className="text-foreground">{step.title}</strong> {step.description}
                  </li>
                ))}
              </ol>
              <Button href={page.briefAction.href}>
                {page.briefAction.label} <ArrowUpRight aria-hidden size={18} />
              </Button>
            </div>
            {commission && (
              <figure>
                {cover && (
                  <div className="relative aspect-video overflow-hidden rounded-2xl">
                    <Image
                      src={cover}
                      alt={commission.coverImage?.alt || commission.title}
                      fill
                      sizes="(min-width: 1024px) 45vw, 95vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <figcaption className="mt-4">
                  <Link className="studio-link" href={`/portfolio/${commission.slug.current}`}>
                    {commission.title} <ArrowUpRight aria-hidden size={18} />
                  </Link>
                  {commission.clientName && (
                    <p className="text-[var(--text-secondary)]">{page.creditPrefix} {commission.clientName}</p>
                  )}
                </figcaption>
              </figure>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
