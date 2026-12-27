import { defineArrayMember, defineField, defineType } from "sanity";

import { editorLink } from "../../../lib/cms/editor-link";
import { CANONICAL_SERVICE_SLUGS } from "../constants";

const CANONICAL_SLUG_SET = new Set<string>(CANONICAL_SERVICE_SLUGS);

export function serviceButton(name: string, title: string, group: string, description?: string) {
  return defineField({
    name, title, group, description, type: "object",
    fields: [
      defineField({ name: "label", title: "Button text", type: "string", validation: r => r.required().max(40) }),
      defineField({
        name: "href", title: "Link", type: "string",
        description: "For example, /contact, #process or a full https:// address.",
        validation: r => r.required().custom(value =>
          !value || !!editorLink(value) || "Enter an https:// link or a page path starting with /.",
        ),
      }),
    ],
  });
}

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  description: "Change the public service card and its detail page here.",
  readOnly: ({ document }) => {
    const id = document?._id?.replace(/^drafts\.|^versions\.[^.]+\./, "");
    return !!id && !CANONICAL_SERVICE_SLUGS.some(slug => id === `service-${slug}`);
  },
  groups: [
    { name: "card", title: "Service card", default: true },
    { name: "detail", title: "Service page" },
    { name: "gallery", title: "Sample gallery" },
    { name: "seo", title: "Search and sharing" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Service name",
      group: "card",
      type: "string",
      description: "Shown on Home, the Services list, navigation and the service page.",
      validation: (r) => r.required().max(55),
    }),
    defineField({
      name: "slug",
      title: "Page address",
      group: "seo",
      type: "slug",
      readOnly: true,
      description: "The address stays the same when you rename this service.",
      validation: (r) =>
        r.required().custom((value) => {
          const current = value?.current;
          if (!current) return "Slug is required";
          if (!CANONICAL_SLUG_SET.has(current)) {
            return `Slug must be one of: ${CANONICAL_SERVICE_SLUGS.join(", ")}`;
          }
          return true;
        }),
    }),
    defineField({
      name: "tagline",
      title: "Short introduction",
      group: "card",
      type: "string",
      description: "Short line under the title on listing and detail pages.",
      validation: (r) => r.required().max(160),
    }),
    defineField({
      name: "sticker", title: "Service icon", type: "r2Asset", group: "card",
      description: "Optional square artwork beside the name on Home, Services and this page. Clear to restore the illustrated icon.",
    }),
    serviceButton("cardAction", "Service card link", "card", "The destination also applies to the service link on Home. Clear to link to this service page."),
    serviceButton("primaryAction", "Main button", "detail"),
    serviceButton("secondaryAction", "Second link", "detail"),
    defineField({
      name: "workHeading", title: "Summary heading", type: "string", group: "detail",
      description: "The last word appears in handwriting.", validation: r => r.max(70),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      group: "detail",
      type: "text",
      rows: 4,
      description: "The paragraph below the two links on this service page.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "showBody", title: "Show additional details below the summary", type: "boolean", group: "detail",
      initialValue: false,
    }),
    defineField({
      name: "body",
      title: "Additional details",
      group: "detail",
      type: "portableBody",
      hidden: ({ document }) => !document?.showBody,
      description: "Use this space for examples or a longer explanation.",
    }),
    defineField({
      name: "capabilitiesHeading", title: "Capabilities heading", type: "string", group: "detail",
      validation: r => r.max(70),
    }),
    defineField({
      name: "capabilities",
      title: "Capabilities",
      group: ["card", "detail"],
      type: "array",
      description: "Drag to reorder. The first three appear on the Services list. All appear on this service page.",
      of: [defineArrayMember({ type: "string", validation: r => r.required().max(60) })],
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({
      name: "showGallery", title: "Show sample gallery", type: "boolean", group: "gallery",
      description: "Switch off to hide the whole gallery without losing your edits.", initialValue: true,
    }),
    defineField({
      name: "galleryHeading", title: "Gallery heading", type: "string", group: "gallery",
      validation: r => r.max(65),
    }),
    defineField({
      name: "galleryIntro", title: "Gallery introduction", type: "text", rows: 2, group: "gallery",
      validation: r => r.max(200),
    }),
    defineField({
      name: "gallery", title: "Six examples", type: "array", group: "gallery",
      description: "Drag to reorder. The first and last illustrations fill the two largest spaces. Select an example to replace its picture or edit its pop-up.",
      validation: r => r.custom((items, context) =>
        context.document?.showGallery === false || (!items && context.document?.showGallery === undefined) ||
        items?.length === 6 || "Add six examples or switch off the sample gallery.",
      ),
      of: [defineArrayMember({
        name: "serviceSample", title: "Example", type: "object",
        fields: [
          defineField({ name: "title", title: "Title", type: "string", validation: r => r.required().max(50) }),
          defineField({ name: "type", title: "Category", type: "string", validation: r => r.required().max(50) }),
          defineField({ name: "description", title: "Description", type: "text", rows: 3, validation: r => r.required().max(150) }),
          defineField({ name: "image", title: "Illustration", type: "r2Asset", validation: r => r.required() }),
        ],
        preview: { select: { title: "title", subtitle: "type" } },
      })],
    }),
    defineField({
      name: "order",
      title: "Order",
      group: "card",
      type: "number",
      readOnly: true,
      description: "Position in the five-service list.",
      validation: (r) => r.required().integer().min(1).max(5),
    }),
    defineField({
      name: "isPlaceholder",
      title: "Placeholder",
      type: "boolean",
      hidden: true,
      initialValue: false,
    }),
    defineField({
      name: "seo",
      title: "Search and sharing",
      group: "seo",
      type: "seoMetadata",
      validation: (r) => r.required(),
    }),
  ],
  orderings: [
    {
      title: "Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "tagline", order: "order" },
    prepare({ title, subtitle, order }) {
      return {
        title: typeof order === "number" ? `${order}. ${title ?? "Service"}` : (title ?? "Service"),
        subtitle: subtitle || "Service",
      };
    },
  },
});
