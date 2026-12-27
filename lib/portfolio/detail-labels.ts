import { editorLink } from "../cms/editor-link";
import { INTERIM_CONTACT_FORM_URL } from "../contact/channels";

export const projectDetailDefaults = {
  challenge: "Challenge",
  solution: "Solution",
  creativeDirection: "Creative direction",
  gameplay: "Gameplay",
  comparison: "Gameplay comparison",
  aspect: "Aspect",
  narrative: "Narrative",
  process: "Process",
  technical: "Technical",
  platforms: "Platforms",
  input: "Input",
  origin: "Origin",
  engine: "Engine",
  impact: "Impact",
  lessonsLearned: "Lessons learned",
  credits: "Credits",
  recognition: "Recognition",
  videos: "Videos",
  links: "Links",
  gallery: "Gallery",
  studio: "Studio",
  client: "Client",
  type: "Type",
  status: "Status",
  period: "Period",
  service: "Service",
  industry: "Industry",
  published: "Published",
  contactStudio: "Get in touch",
  contactClient: "Discuss a similar project",
  contactHref: INTERIM_CONTACT_FORM_URL,
  back: "All projects",
  backHref: "/portfolio",
  industryHref: "/portfolio",
  serviceName: "",
  serviceHref: "",
  homeBreadcrumb: "Home",
  portfolioBreadcrumb: "Portfolio",
};

export type ProjectDetailLabels = typeof projectDetailDefaults;

export function mapProjectDetailLabels(value: unknown): ProjectDetailLabels | undefined {
  if (!value || typeof value !== "object") return;
  const labels = { ...projectDetailDefaults };
  for (const field of Object.keys(labels) as Array<keyof ProjectDetailLabels>) {
    const candidate = (value as Record<string, unknown>)[field];
    if (typeof candidate !== "string" || !candidate.trim()) continue;
    labels[field] = field.endsWith("Href") ? editorLink(candidate, labels[field]) : candidate.trim();
  }
  return labels;
}
