import { getServicePresentation, serviceCopy } from "../../../app/(frontend)/services/service-content";
import { servicesFallback } from "../../../lib/cms/fallbacks/services";
import { mapService } from "../../../lib/cms/mappers";
import { serviceDefaults, servicesPageDefaults } from "../../../lib/cms/service-defaults";
import { CANONICAL_SERVICES } from "../../../sanity/schemaTypes/constants";
import { buildServiceDocument } from "../seed/builders/services";

type Document = Record<string, unknown>;

/** Populate an isolated copy only. Leave archived services and existing editorial changes alone. */
export function prepareServices(docs: Document[]): void {
  if (!docs.some(doc => doc._id === "servicesPage")) {
    const page = structuredClone(servicesPageDefaults);
    const example = docs.find(doc => doc._type === "portfolio" && doc.projectType === "client-work" && !doc.isPlaceholder);
    docs.push({
      _id: "servicesPage",
      _type: "servicesPage",
      ...page,
      steps: page.steps.map(step => ({ ...step, _type: "serviceStep" })),
      seo: { _type: "seoMetadata", ...page.seo },
      ...(example?._id ? { project: { _type: "reference", _ref: example._id } } : {}),
    });
  }

  for (const { documentId, slug } of CANONICAL_SERVICES) {
    let doc = docs.find(item => item._id === documentId);
    if (!doc) {
      const original = servicesFallback.find(item => item.slug.current === slug)!;
      const copy = serviceCopy[slug];
      doc = buildServiceDocument({
        ...original, ...copy, body: [], seo: { ...original.seo, description: copy.tagline },
      });
      docs.push(doc);
    }
    const service = mapService(doc);
    if (!service || service.slug.current !== slug) continue;
    const visible = getServicePresentation(service);
    if (visible !== service) {
      // Retire the exact old seed summary, including its duplicate rich-text paragraph.
      doc.tagline = visible.tagline;
      doc.summary = visible.summary;
      doc.body = [];
      doc.seo = { ...(doc.seo as Document), description: visible.seo.description };
    }
    doc.isPlaceholder = false;
    doc.cardAction ??= { label: "View service", href: `/services/${slug}` };
    const defaults = structuredClone(serviceDefaults);
    doc.primaryAction ??= defaults.primaryAction;
    doc.secondaryAction ??= defaults.secondaryAction;
    doc.workHeading ??= defaults.workHeading;
    doc.showBody ??= false;
    doc.capabilitiesHeading ??= defaults.capabilitiesHeading;
    doc.showGallery ??= true;
    doc.galleryHeading ??= defaults.galleryHeading;
    doc.galleryIntro ??= defaults.galleryIntro;
    doc.gallery ??= defaults.gallery.map(sample => ({
      ...sample, _type: "serviceSample", image: { _type: "r2Asset", ...sample.image },
    }));
  }
}
