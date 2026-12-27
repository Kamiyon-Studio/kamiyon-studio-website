import { serializeJsonLd } from "@/lib/seo/serialize-jsonld";
import type { Metadata } from "next";

import { ContactFAQ } from "@/components/sections/ContactFAQ";
import { ContactHero } from "@/components/sections/ContactHero";
import { contactPageFallback, resolveWithFallback } from "@/lib/cms/fallbacks";
import { getContactPage } from "@/lib/cms/queries";
import { getFaqJsonLd } from "@/lib/seo/faq-jsonld";
import { buildSitePageMetadata as buildPageMetadata } from "@/lib/site-settings/metadata";

async function getContactContent() {
  const cmsContactPage = await getContactPage();

  return resolveWithFallback(cmsContactPage, contactPageFallback);
}

export async function generateMetadata(): Promise<Metadata> {
  const contactPage = await getContactContent();

  return buildPageMetadata({
    title: contactPage.seo.title,
    description: contactPage.seo.description,
    path: "/contact",
    ogImage: contactPage.seo.ogImage,
    noIndex: contactPage.seo.noIndex,
  });
}

export default async function ContactPage() {
  const contactPage = await getContactContent();
  const faqJsonLd =
    contactPage.faq.length > 0 ? getFaqJsonLd(contactPage.faq) : null;

  return (
    <>
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
        />
      ) : null}
      <ContactHero contactPage={contactPage} />
      <ContactFAQ faq={contactPage.faq} heading={contactPage.faqHeading} accent={contactPage.faqAccent} />
    </>
  );
}
