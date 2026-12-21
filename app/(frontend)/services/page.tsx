import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ServicesHero } from "@/components/sections/ServicesHero";
import { ServicesListing } from "@/components/sections/ServicesListing";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { demoPortfolio, resolveWithFallback, servicesFallback } from "@/lib/cms/fallbacks";
import { getCmsImageUrl } from "@/lib/cms/image";
import { getPortfolioItems, getServices } from "@/lib/cms/queries";
import { INTERIM_CONTACT_FORM_URL } from "@/lib/contact/channels";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getServicePresentation } from "./service-content";

export const metadata: Metadata = buildPageMetadata({
  title: "Services",
  description:
    "Commission a game, prototype a digital product or work with Kamiyon Studio on interface design, game art, branding and community events.",
  path: "/services",
});

export default async function ServicesPage() {
  const [publishedServices, projects] = await Promise.all([getServices(), getPortfolioItems()]);
  const services = resolveWithFallback(publishedServices, servicesFallback);
  const commission = resolveWithFallback(projects, demoPortfolio).find((item) =>
    item.projectType === "client-work" && !item.isPlaceholder,
  );
  const cover = getCmsImageUrl(commission?.coverImage);

  return (
    <>
      <ServicesHero />
      <ServicesListing services={services.map(getServicePresentation)} />
      <section id="process" aria-labelledby="process-heading" className="studio-band">
        <Container>
          <div className={commission ? "mx-auto grid max-w-[68rem] items-center gap-12 lg:grid-cols-2 lg:gap-16" : "mx-auto max-w-2xl"}>
            <div>
              <h2 id="process-heading" className="text-4xl font-semibold md:text-5xl">
                How we work <span className="hand">together</span>
              </h2>
              <ol className="my-7 space-y-5 text-[var(--text-secondary)] leading-relaxed md:text-lg">
                <li>
                  <strong className="text-foreground">Share your brief.</strong> Tell us who
                  it’s for, what they should be able to do and when you need it.
                </li>
                <li>
                  <strong className="text-foreground">Review a first version.</strong> We agree
                  on the scope, then share a playable prototype, design draft or program outline
                  for your feedback.
                </li>
                <li>
                  <strong className="text-foreground">Prepare for launch.</strong> We refine
                  the work with you, hand over the agreed files and plan any ongoing support.
                </li>
              </ol>
              <Button href={INTERIM_CONTACT_FORM_URL}>
                Send a brief <ArrowUpRight aria-hidden size={18} />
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
                    <p className="text-[var(--text-secondary)]">Made for {commission.clientName}</p>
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
