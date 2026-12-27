import { defineField, defineType } from "sanity";
import { editorLink } from "@/lib/cms/editor-link";

export const teamMember = defineType({
  name: "teamMember",
  title: "Team Member",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", title: "Role", type: "string", validation: (r) => r.required() }),
    defineField({ name: "bio", title: "Bio", type: "text", description: "Leave blank to omit the biography." }),
    defineField({ name: "photo", title: "Photo for the timeline and byline", type: "r2Asset" }),
    defineField({
      name: "inkPortrait", title: "Team portrait", type: "r2Asset",
      description: "Portrait shown on the team card and profile. Use a vertical image.",
    }),
    defineField({
      name: "usePhoto", title: "Use the photo on the team card instead", type: "boolean", initialValue: false,
    }),
    defineField({
      name: "socialLinks",
      title: "Social links",
      description: "The first available link opens from the profile button.",
      type: "array",
      of: [{ type: "socialLink" }],
      validation: (r) => r.custom((links) =>
        !links || links.every((link) => {
          const item = link as { url?: string; isPlaceholder?: boolean };
          return item.isPlaceholder || Boolean(editorLink(item.url));
        }) || "Check the profile link destinations.",
      ),
    }),
    defineField({ name: "order", title: "Order", type: "number", validation: (r) => r.required() }),
    defineField({
      name: "isPlaceholder",
      title: "Placeholder",
      type: "boolean",
      initialValue: true,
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
    select: { title: "name", subtitle: "role" },
  },
});
