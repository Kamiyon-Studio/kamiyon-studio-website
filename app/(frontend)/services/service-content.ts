import { servicesFallback } from "@/lib/cms/fallbacks/services";
import { isServiceCategoryValue, type ServiceCategoryValue } from "@/lib/cms/taxonomies";
import type { Service } from "@/lib/cms/types";

export const serviceCopy: Record<ServiceCategoryValue, Pick<Service, "tagline" | "summary">> = {
  "game-development": {
    tagline: "Make a lesson playable or turn your mascot into the star of an arcade game.",
    summary: "We prototype the main action first, from sorting wildlife cards to steering a character through obstacles. Once players can try it, we refine the controls, build levels and prepare the game for your platform.",
  },
  "product-development": {
    tagline: "Test a web or mobile product with the people who will use it.",
    summary: "We map the task your users need to complete and build a working prototype around it. Their feedback helps us decide together which features belong in the first release.",
  },
  "ui-design": {
    tagline: "Design an app interface, a game menu or the characters who guide players through it.",
    summary: "We map the steps between screens and design the buttons, icons and prompts that help people find their way. We also create character and environment art, 3D models and promotional graphics for your launch.",
  },
  branding: {
    tagline: "Bring one visual identity to your logo, pitch deck and launch campaign.",
    summary: "We design your logo, choose type and colors, and show how they work in a presentation or social post. Brand guidelines give your team a reference for the next piece they create.",
  },
  "community-events": {
    tagline: "Give your community a reason to build together at a workshop, hackathon or game jam.",
    summary: "We plan activities around what participants want to learn or make. A student group might start with a hands-on workshop, then bring teams together for a game jam.",
  },
};

// The five original Sanity records still flag their seed copy as a placeholder.
// Use the studio brief only for those records and respect subsequent editorial changes.
export function getServicePresentation(service: Service): Service {
  const slug = service.slug.current;
  if (!service.isPlaceholder || !isServiceCategoryValue(slug)) return service;
  const seed = servicesFallback.find((entry) => entry.slug.current === slug);
  if (
    !seed ||
    service.title !== seed.title ||
    service.tagline !== seed.tagline ||
    service.summary !== seed.summary ||
    service.body.length !== 1 ||
    service.body[0].children.map((span) => span.text).join("") !== seed.summary
  ) {
    return service;
  }

  const copy = serviceCopy[slug];
  return {
    ...service,
    ...copy,
    body: [],
    isPlaceholder: false,
    seo: {
      ...service.seo,
      description: service.seo.description === seed.seo.description
        ? copy.tagline
        : service.seo.description,
    },
  };
}
