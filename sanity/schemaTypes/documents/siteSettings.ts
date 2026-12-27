import { defineArrayMember, defineField, defineType } from "sanity";

import { editorLink } from "@/lib/cms/editor-link";

const validDestination = (value: string | undefined) =>
  !value || Boolean(editorLink(value)) || "Use a site path, #anchor, HTTPS URL or mailto address.";

function linkFields(maxLength: number) {
  return [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (r) => r.required().max(maxLength),
    }),
    defineField({
      name: "href",
      title: "Destination",
      type: "string",
      description: "Use / for the homepage or a path such as /games. External HTTPS links open in a new tab.",
      validation: (r) => r.required().custom(validDestination),
    }),
  ];
}

function links(name: string, title: string, group: string, max: number, description: string) {
  return defineField({
    name,
    title,
    group,
    description,
    type: "array",
    of: [defineArrayMember({
      name: "navigationLink",
      title: "Link",
      type: "object",
      fields: linkFields(group === "header" ? 16 : 24),
      preview: { select: { title: "label", subtitle: "href" } },
    })],
    validation: (r) => r.min(1).max(max).custom((items) => {
      const destinations = (items as { href?: string }[] | undefined)?.map((item) => item.href?.trim()) ?? [];
      return new Set(destinations).size === destinations.length || "Use each destination only once.";
    }),
  });
}

function button(name: string, title: string, group: string) {
  return defineField({
    name,
    title,
    group,
    type: "object",
    fields: linkFields(group === "header" ? 18 : 32),
  });
}

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  groups: [
    { name: "general", title: "General", default: true },
    { name: "header", title: "Header" },
    { name: "menu", title: "Expanded menu" },
    { name: "footer", title: "Footer" },
    { name: "search", title: "Search and sharing" },
  ],
  fields: [
    defineField({
      name: "siteName",
      title: "Site name",
      type: "string",
      group: "general",
      validation: (r) => r.required().max(30),
      initialValue: "Kamiyon Studio",
    }),
    defineField({
      name: "tagline", title: "Tagline", type: "text", group: "general",
      description: "Shown when the footer motto is empty.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "publicEmail", title: "Public email", type: "string", group: "general",
      description: "Used in search engine information and for the default email icon.",
      validation: (r) => r.email(),
    }),
    defineField({
      name: "socialLinks",
      title: "Social and email icons",
      group: "general",
      type: "array",
      of: [{ type: "socialLink" }],
      validation: (r) => r.custom((value) => {
        const icons = (value ?? []) as { platform?: string; url?: string; isPlaceholder?: boolean }[];
        const platforms = icons.map(({ platform }) => platform);
        if (new Set(platforms).size !== platforms.length) return "Select each platform only once.";
        for (const { platform, url, isPlaceholder } of icons) {
          if (!url || isPlaceholder) continue;
          const href = platform === "email" ? `mailto:${url.replace(/^mailto:/i, "")}` : url;
          if (!editorLink(href)) return "Use a valid email address or HTTPS link for each icon.";
        }
        return true;
      }),
    }),
    defineField({
      name: "headerLogo", title: "Header logo", type: "r2Asset", group: "header",
      description: "Use a square logo with a transparent background. The site name appears beside it.",
    }),
    links("headerLinks", "Desktop links", "header", 4, "Up to four short links beside the logo. Drag to reorder."),
    button("headerCta", "Header button", "header"),
    links("menuLinks", "Menu links", "menu", 8, "The /services link also lists published services. Drag to reorder."),
    button("menuCta", "Menu button", "menu"),
    defineField({
      name: "defaultSeo",
      title: "Default search and sharing preview",
      group: "search",
      description: "Pages with their own title, description or image use those values first.",
      type: "seoMetadata",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "globalCtas",
      title: "Global CTAs",
      hidden: true,
      type: "array",
      of: [{ type: "cta" }],
    }),
    defineField({
      name: "footerLogo", title: "Footer logo", type: "r2Asset", group: "footer",
      description: "Use a square logo or leave this empty to reuse the header logo.",
    }),
    defineField({ name: "footerText", title: "Footer motto", type: "text", group: "footer", rows: 2 }),
    links("footerLinks", "Footer links", "footer", 8, "Up to eight links in two columns. Leave empty to reuse the menu."),
    links("footerLegalLinks", "Legal links", "footer", 2, "Links beside the copyright notice."),
    defineField({
      name: "footerMarqueeKeywords",
      title: "Footer marquee keywords",
      hidden: true,
      type: "array",
      of: [{ type: "string" }],
      initialValue: [
        "Games",
        "EdTech",
        "Portfolio",
        "Interactive Experiences",
        "Contact",
      ],
    }),
    defineField({
      name: "footerCtaHeading",
      title: "Contact heading",
      group: "footer",
      description: "Shown on interior pages. The homepage has its own invitation.",
      type: "string",
      initialValue: "Ready to begin?",
    }),
    button("footerCta", "First footer button", "footer"),
    defineField({
      name: "footerSecondaryCtaLabel",
      title: "Second footer button label",
      group: "footer",
      type: "string",
      validation: (r) => r.max(32),
      initialValue: "View portfolio",
    }),
    defineField({
      name: "footerSecondaryCtaHref",
      title: "Second footer button destination",
      group: "footer",
      type: "string",
      validation: (r) => r.custom(validDestination),
      initialValue: "/portfolio",
    }),
    defineField({
      name: "footerCopyrightSuffix",
      title: "Footer copyright suffix",
      group: "footer",
      type: "string",
      initialValue: "All rights reserved.",
    }),
    defineField({
      name: "footerLocationPrefix",
      title: "Footer location prefix",
      group: "footer",
      type: "string",
      initialValue: "Based in ",
    }),
    defineField({
      name: "footerLocation",
      title: "Footer location",
      group: "footer",
      type: "string",
      initialValue: "Biñan City, Laguna, Philippines",
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
});
