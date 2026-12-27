import type { Portfolio, Service } from "@/lib/cms/types";
import { getCmsImageUrl } from "@/lib/cms/image";
import { PRODUCTION_CANONICAL_ORIGIN as origin } from "./site-url";

/** Describe what is shown on the page without assuming a release, price or platform. */
export function getContentJsonLd(doc: Portfolio | Service) {
  const service = doc._type === "service";
  const url = `${origin}/${service ? "services" : "portfolio"}/${doc.slug.current}`;
  const studio = { "@id": `${origin}/#organization` };
  const image = service ? null : getCmsImageUrl(doc.coverImage);

  return {
    "@context": "https://schema.org",
    "@type": service ? "Service" : "CreativeWork",
    "@id": `${url}#${service ? "service" : "project"}`,
    name: doc.title,
    url,
    description: service ? doc.summary : doc.shortDescription,
    ...(service ? { provider: studio, serviceType: doc.title } :
      doc.projectType === "client-work" ? { contributor: studio } : { creator: studio }),
    ...(image ? { image: new URL(image, origin).href } : {}),
  };
}
