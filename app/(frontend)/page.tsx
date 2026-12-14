import type { Metadata } from "next";

import { Hero, selectHeroProject } from "@/components/sections/Hero";
import { HomeContact } from "@/components/sections/HomeContact";
import { HomeScrollMarker } from "@/components/sections/HomeScrollMarker";
import { PartnersMarquee } from "@/components/sections/PartnersMarquee";
import { ProjectsBento } from "@/components/sections/ProjectsBento";
import { RecognitionAwards } from "@/components/sections/RecognitionAwards";
import {
  ServicesStack,
  type ServiceStackSlide,
} from "@/components/sections/ServicesStack";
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
import { HOME_SECTION_NAV } from "@/lib/home/section-nav";
import { pickServiceHoverImages } from "@/lib/portfolio/service-hover-images";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { HomePage, Portfolio, Service } from "@/lib/cms/types";

async function getHomePageContent() {
  const [homeCms, allPortfolioItems] = await Promise.all([
    getHomePage(),
    getPortfolioItems(),
  ]);

  if (homeCms === null) {
    // Missing singleton follows the explicit demo/production fallback policy.
    const [services, partners, awards] = await Promise.all([
      getServices(),
      getPartners(),
      getAwards(),
    ]);

    const portfolioItems = resolveWithFallback(
      allPortfolioItems,
      portfolioItemsFallback,
    );

    return {
      home: resolveWithFallback(homeCms, homePageFallback) as HomePage,
      portfolioItems,
      serviceHoverItems: portfolioItems,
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
    serviceHoverItems: allPortfolioItems ?? homeCms.portfolioItems,
    services: homeCms.services,
    awards: homeCms.awards.filter((award) => !award.isPlaceholder),
    partners: homeCms.partners.filter((partner) => !partner.isPlaceholder).map(mapPartnerToMarqueeItem),
  };
}

function toServiceStackSlides(
  services: Service[],
  portfolioItems: Portfolio[],
): ServiceStackSlide[] {
  return [...services]
    .sort((a, b) => a.order - b.order)
    .map((service) => ({
      id: service.slug.current,
      eyebrow: "Services",
      title: service.title,
      summary: service.tagline || service.summary,
      exploreHref: `/services/${service.slug.current}`,
      images: pickServiceHoverImages(portfolioItems, service.slug.current),
    }));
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
  const { home, portfolioItems, serviceHoverItems, services, partners, awards } =
    await getHomePageContent();

  const heroProject = selectHeroProject(portfolioItems);

  const contact = home.contactCta ?? homePageFallback.contactCta;
  const serviceSlides = toServiceStackSlides(services, serviceHoverItems);
  const sections = HOME_SECTION_NAV.filter(({ id }) => {
    if (id === "home-projects") return portfolioItems.length > 0;
    if (id === "home-partners") return partners.length > 0;
    if (id === "home-recognition") return awards.length > 0;
    if (id === "home-services") return serviceSlides.length > 0;
    return true;
  });

  return (
    <>
      <HomeScrollMarker sections={sections} />
      <Hero project={heroProject} />
      {portfolioItems.length > 0 ? (
        <ProjectsBento
          caseStudies={portfolioItems}
        />
      ) : null}
      {partners.length > 0 ? (
        <PartnersMarquee eyebrow="Trusted by" partners={partners} />
      ) : null}
      {awards.length > 0 ? <RecognitionAwards awards={awards} /> : null}
      {/* TestimonialsMarquee kept in-repo; hidden on Home (ADR-035). */}
      {serviceSlides.length > 0 ? (
        <ServicesStack slides={serviceSlides} />
      ) : null}
      <HomeContact
        heading={contact.title}
        body={contact.body}
        ctaLabel={contact.ctaLabel}
        ctaHref={contact.ctaHref}
      />
    </>
  );
}
