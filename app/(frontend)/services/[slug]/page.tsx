import { serializeJsonLd } from "@/lib/seo/serialize-jsonld";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServiceDetail } from "@/components/sections/ServiceDetail";
import {
  canUseDemoContent,
  demoPortfolio,
  resolveWithFallback,
  servicesFallback,
} from "@/lib/cms/fallbacks";
import { getPortfolioItems, getServiceBySlug, getServices } from "@/lib/cms/queries";
import { getBreadcrumbJsonLd } from "@/lib/seo/breadcrumb-jsonld";
import { getContentJsonLd } from "@/lib/seo/content-jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getServicePresentation } from "../service-content";

type ServiceDetailPageProps = {
  params: Promise<{ slug: string }>;
};

async function getServiceContent(slug: string) {
  const cmsService = await getServiceBySlug(slug);

  if (cmsService) {
    return getServicePresentation(cmsService);
  }

  const demo = canUseDemoContent() && servicesFallback.find((service) => service.slug.current === slug);
  return demo ? getServicePresentation(demo) : null;
}

export async function generateStaticParams() {
  const services = resolveWithFallback(await getServices(), servicesFallback);

  return services.map((service) => ({ slug: service.slug.current }));
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceContent(slug);

  if (!service) {
    return {};
  }

  return buildPageMetadata({
    title: service.seo.title || service.title,
    description: service.seo.description || service.summary,
    path: `/services/${service.slug.current}`,
    ogImage: service.seo.ogImage,
    noIndex: service.seo.noIndex,
  });
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const [service, projects] = await Promise.all([getServiceContent(slug), getPortfolioItems()]);

  if (!service) {
    notFound();
  }

  const related = resolveWithFallback(projects, demoPortfolio).filter(
    (item) => item.serviceType === slug && !item.isPlaceholder && !item.seo.noIndex,
  );
  const project = related.find((item) => item.projectType === "client-work") ?? related[0];

  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", href: "/" },
    { name: "Services", href: "/services" },
    { name: service.title, href: `/services/${service.slug.current}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(getContentJsonLd(service)) }}
      />
      <ServiceDetail service={service} project={project} />
    </>
  );
}
