import { serializeJsonLd } from "@/lib/seo/serialize-jsonld";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudy } from "@/components/sections/CaseStudy";
import {
  canUseDemoContent,
  resolveWithFallback,
  portfolioItemsFallback,
} from "@/lib/cms/fallbacks";
import { getPortfolioItemBySlug, getPortfolioItems } from "@/lib/cms/queries";
import { getBreadcrumbJsonLd } from "@/lib/seo/breadcrumb-jsonld";
import { getContentJsonLd } from "@/lib/seo/content-jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

type PortfolioItemPageProps = {
  params: Promise<{ slug: string }>;
};

async function getPortfolioContent(slug: string) {
  const cmsItem = await getPortfolioItemBySlug(slug);

  if (cmsItem) {
    return cmsItem;
  }

  return !canUseDemoContent()
    ? null
    : (portfolioItemsFallback.find((item) => item.slug.current === slug) ??
        null);
}

export async function generateStaticParams() {
  const items = resolveWithFallback(
    await getPortfolioItems(),
    portfolioItemsFallback,
  );

  return items.map((item) => ({ slug: item.slug.current }));
}

export async function generateMetadata({
  params,
}: PortfolioItemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPortfolioContent(slug);

  if (!item) {
    return {};
  }

  return buildPageMetadata({
    title: item.seo.title || item.title,
    description: item.seo.description || item.shortDescription,
    path: `/portfolio/${item.slug.current}`,
    ogImage: item.seo.ogImage ?? item.coverImage,
    noIndex: item.seo.noIndex,
  });
}

export default async function PortfolioItemPage({
  params,
}: PortfolioItemPageProps) {
  const { slug } = await params;
  const item = await getPortfolioContent(slug);

  if (!item) {
    notFound();
  }

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", href: "/" },
    { name: "Portfolio", href: "/portfolio" },
    { name: item.title, href: `/portfolio/${item.slug.current}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(getContentJsonLd(item)) }}
      />
      <CaseStudy caseStudy={item} />
    </>
  );
}
