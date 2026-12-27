import { defineArrayMember, defineField, defineType } from "sanity";
import { serviceButton } from "./service";

export const servicesPage = defineType({
  name: "servicesPage",
  title: "Services page",
  type: "document",
  groups: [
    { name: "intro", title: "Introduction", default: true },
    { name: "process", title: "How we work" },
    { name: "seo", title: "Search and sharing" },
  ],
  fields: [
    defineField({
      name: "title", title: "Heading", type: "string", group: "intro",
      description: "The last word appears in handwriting. Edit the five service cards in Services.",
      validation: r => r.required().max(65),
    }),
    defineField({ name: "intro", title: "Introduction", type: "text", rows: 4, group: "intro", validation: r => r.required().max(360) }),
    defineField({
      name: "illustration", title: "Opening illustration", type: "r2Asset", group: "intro",
      description: "Optional landscape image. Clear it to show the illustrated controller.",
    }),
    serviceButton("primaryAction", "Main button", "intro"),
    serviceButton("secondaryAction", "Second link", "intro", "Use #process to jump to the steps below."),
    defineField({
      name: "emptyMessage", title: "When no services are available", type: "text", rows: 2, group: "intro",
      validation: r => r.required(),
    }),
    defineField({ name: "processHeading", title: "Section heading", type: "string", group: "process", validation: r => r.required().max(75) }),
    defineField({
      name: "steps", title: "Process steps", type: "array", group: "process",
      description: "Drag the steps into the order a client should follow.",
      validation: r => r.required().min(1),
      of: [defineArrayMember({
        name: "serviceStep", title: "Step", type: "object",
        fields: [
          defineField({ name: "title", title: "Bold opening", type: "string", validation: r => r.required().max(70) }),
          defineField({ name: "description", title: "Explanation", type: "text", rows: 3, validation: r => r.required().max(300) }),
        ],
        preview: { select: { title: "title", subtitle: "description" } },
      })],
    }),
    serviceButton("briefAction", "Button below the steps", "process"),
    defineField({
      name: "project", title: "Featured client project", type: "reference", group: "process",
      description: "Uses the project’s title, cover, client name and link. Clear to hide the example.",
      to: [{ type: "portfolio" }],
      options: { disableNew: true, filter: 'projectType == "client-work" && isPlaceholder != true' },
    }),
    defineField({ name: "creditPrefix", title: "Text before the client name", type: "string", group: "process", validation: r => r.required().max(50) }),
    defineField({ name: "seo", title: "Search and sharing", type: "seoMetadata", group: "seo", validation: r => r.required() }),
  ],
  preview: { prepare: () => ({ title: "Services page" }) },
});
