import { serviceGameSamples } from "@/components/sections/service-game-samples";
import { INTERIM_CONTACT_FORM_URL } from "@/lib/contact/channels";
import { editorLink } from "./editor-link";
import type { Cta, ServiceSample } from "./types";

export function serviceAction(value: unknown): Cta | undefined {
  if (!value || typeof value !== "object") return;
  const { label, href } = value as Partial<Cta>;
  const safeHref = editorLink(href);
  if (!safeHref || typeof label !== "string" || !label.trim()) return;
  return { label: label.trim(), href: safeHref };
}

// Preserve the current design until an editor publishes the new fields.
export const serviceDefaults = {
  primaryAction: { label: "Start a project", href: "/contact" },
  secondaryAction: { label: "All services", href: "/services" },
  workHeading: "How we work",
  capabilitiesHeading: "Capabilities",
  galleryHeading: "Sample games",
  galleryIntro: "Select an illustration to explore a fictional game concept.",
  gallery: serviceGameSamples.map(({ image, ...sample }, index) => ({
    ...sample,
    _key: `sample-${index + 1}`,
    image: { url: image, alt: "" },
  })) satisfies ServiceSample[],
};

export const servicesPageDefaults = {
  title: "Our services.",
  intro: "Bring us a game idea, a classroom challenge or a brand in need of a new look. We can join your team for a prototype or stay through launch.",
  primaryAction: serviceDefaults.primaryAction,
  secondaryAction: { label: "How we work", href: "#process" },
  emptyMessage: "The service list is unavailable right now. Send us a brief and we’ll help you find the right fit.",
  processHeading: "How we work together",
  steps: [
    { _key: "brief", title: "Share your brief.", description: "Tell us who it’s for, what they should be able to do and when you need it." },
    { _key: "review", title: "Review a first version.", description: "We agree on the scope, then share a playable prototype, design draft or program outline for your feedback." },
    { _key: "launch", title: "Prepare for launch.", description: "We refine the work with you, hand over the agreed files and plan any ongoing support." },
  ],
  briefAction: { label: "Send a brief", href: INTERIM_CONTACT_FORM_URL },
  creditPrefix: "Made for",
  seo: {
    title: "Services",
    description: "Commission a game, prototype a digital product or work with Kamiyon Studio on interface design, game art, branding and community events.",
  },
};
