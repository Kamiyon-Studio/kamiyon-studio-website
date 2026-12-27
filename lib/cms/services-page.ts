import { defineQuery } from "next-sanity";
import { safeSanityFetch } from "./fetch";
import { mapR2AssetToCmsImage } from "./media";
import { serviceAction, servicesPageDefaults as defaults } from "./service-defaults";
import type { CmsImage, Cta, SeoMetadata } from "./types";

export const servicesPageQuery = defineQuery(/* groq */ `
  *[_type == "servicesPage" && _id == "servicesPage"][0]{
    title, intro, illustration{ url, key, alt },
    primaryAction{ label, href }, secondaryAction{ label, href }, emptyMessage,
    processHeading, steps[]{ _key, title, description }, briefAction{ label, href },
    "projectSlug": project->slug.current, creditPrefix,
    seo{ title, description, noIndex, ogImage{ url, key, alt } }
  }
`);

export type ServicesPageContent = {
  title: string;
  intro: string;
  illustration?: CmsImage;
  primaryAction: Cta;
  secondaryAction: Cta;
  emptyMessage: string;
  processHeading: string;
  steps: typeof defaults.steps;
  briefAction: Cta;
  projectSlug?: string | null;
  creditPrefix: string;
  seo: SeoMetadata;
};

function text(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export async function getServicesPage(): Promise<ServicesPageContent> {
  const page = await safeSanityFetch<ServicesPageContent>(
    servicesPageQuery, {}, { tags: ["sanity", "servicesPage", "portfolio"] },
  );
  if (!page) return defaults;

  return {
    title: text(page.title, defaults.title),
    intro: text(page.intro, defaults.intro),
    illustration: mapR2AssetToCmsImage(page.illustration),
    primaryAction: serviceAction(page.primaryAction) ?? defaults.primaryAction,
    secondaryAction: serviceAction(page.secondaryAction) ?? defaults.secondaryAction,
    emptyMessage: text(page.emptyMessage, defaults.emptyMessage),
    processHeading: text(page.processHeading, defaults.processHeading),
    steps: Array.isArray(page.steps)
      ? page.steps.filter((step) => step && typeof step.title === "string" && typeof step.description === "string")
      : defaults.steps,
    briefAction: serviceAction(page.briefAction) ?? defaults.briefAction,
    // An intentionally cleared project hides the example. Only the old page auto-selects one.
    projectSlug: page.projectSlug || null,
    creditPrefix: text(page.creditPrefix, defaults.creditPrefix),
    seo: {
      title: text(page.seo?.title, defaults.seo.title),
      description: text(page.seo?.description, defaults.seo.description),
      noIndex: page.seo?.noIndex === true,
      ogImage: mapR2AssetToCmsImage(page.seo?.ogImage),
    },
  };
}
