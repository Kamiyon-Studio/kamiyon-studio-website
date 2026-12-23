import { defineField } from "sanity";
import { isPublicSlug } from "@/lib/cms/public-slug";

export function publicationSlug(group?: string) {
  return defineField({
    name: "slug",
    title: "Page address",
    type: "slug",
    group,
    description: "Generate from the title. Keep this address after publication so existing links still work.",
    options: { source: "title", maxLength: 96 },
    validation: (rule) => rule.required().custom((value) =>
      isPublicSlug(value?.current) || "Use up to 96 letters, numbers, hyphens or underscores. Start with a letter or number.",
    ),
  });
}

export function socialFields(group?: string) {
  return [
    defineField({
      name: "shareOnSocial",
      title: "Share on social channels",
      type: "boolean",
      group,
      initialValue: false,
      description: "Send this release to Buffer once on publication, after the studio has connected its accounts. Confirm client permission first.",
      validation: (rule) => rule.custom((value, { document }) => {
        if (!value) return true;
        if (typeof document?.publishedAt !== "string" || !(Date.parse(document.publishedAt) <= Date.now())) {
          return "Choose a current or past publication time before sharing. For future launches, publish and enable sharing at launch.";
        }
        const seo = document.seo as { noIndex?: boolean } | undefined;
        if (seo?.noIndex || document.isPlaceholder) return "Only share real, indexable work.";
        return true;
      }),
    }),
    defineField({
      name: "socialCaption",
      title: "Social caption",
      type: "text",
      rows: 3,
      group,
      hidden: ({ document }) => document?.shareOnSocial !== true,
      description: "Optional. Buffer adds the link. Leave blank to use the title.",
      validation: (rule) => rule.max(125),
    }),
  ];
}
