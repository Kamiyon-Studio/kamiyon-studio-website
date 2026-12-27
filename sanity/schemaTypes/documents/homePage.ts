import { defineArrayMember, defineField, defineType } from "sanity";
import { opening, pageCards } from "./websitePages";
import { editorLink } from "@/lib/cms/editor-link";

/**
 * RFC — Sanity ↔ Frontend Align §1.1
 * Named fields (not a block renderer). Studio order matches frontend bands.
 */
export const homePage = defineType({
  name: "homePage",
  title: "Home Page",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Internal page title",
      type: "string",
      validation: (r) => r.required(),
    }),
    opening,
    defineField({
      name: "partners",
      title: "Partners",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "partner" }] })],
    }),
    pageCards(),
    defineField({
      name: "portfolioItems",
      hidden: true,
      title: "Portfolio items",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "portfolio" }] })],
    }),
    defineField({
      name: "awards",
      title: "Awards",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "award" }] })],
    }),
    defineField({
      name: "testimonials",
      hidden: true,
      title: "Testimonials",
      type: "array",
      description:
        "Quoted people shown on Home after Awards. Empty list hides the section — do not add invented quotes.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "testimonial" }] })],
    }),
    defineField({
      name: "services",
      title: "Services",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
    }),
    defineField({
      name: "contactCta",
      title: "Closing invitation",
      type: "object",
      fields: [
        defineField({
          name: "title",
          title: "Title",
          type: "string",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "body",
          title: "Body",
          type: "text",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "ctaLabel",
          title: "Button text",
          type: "string",
          validation: (r) => r.required(),
        }),
        defineField({
          name: "ctaHref",
          title: "Button destination",
          type: "string",
          validation: (r) => r.required().custom(value => !!editorLink(value) || "Enter a page path or secure website link."),
        }),
      ],
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seoMetadata",
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Home Page" }),
  },
});
