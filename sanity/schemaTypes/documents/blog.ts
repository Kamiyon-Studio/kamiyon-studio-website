import { defineField, defineType } from "sanity";
import { publicationSlug, socialFields } from "../objects/publication";
import { postNavigationDefaults } from "@/lib/cms/publication";
import { pageLinkField, pageTextField } from "./pageFields";

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  readOnly: () => true,
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "bio", title: "Bio", type: "text" }),
    defineField({ name: "avatar", title: "Avatar", type: "r2Asset" }),
  ],
  preview: {
    select: { title: "name" },
  },
});

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  readOnly: () => true,
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { title: "title" },
  },
});

export const tag = defineType({
  name: "tag",
  title: "Tag",
  type: "document",
  readOnly: () => true,
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { title: "title" },
  },
});

export const post = defineType({
  name: "post",
  title: "Blog & news",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    publicationSlug(),
    defineField({
      name: "authors",
      title: "Authors",
      type: "array",
      of: [{ type: "reference", to: [{ type: "teamMember" }] }],
      validation: (r) => r.min(1),
    }),
    defineField({
      name: "featuredImage",
      title: "Featured image",
      type: "r2Asset",
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "blogBody",
      validation: (r) => r.required().min(1),
    }),
    pageTextField("navigationLabel", "Article links accessibility label", postNavigationDefaults.navigationLabel),
    pageTextField("backLabel", "Back link label", postNavigationDefaults.backLabel),
    pageLinkField("backHref", "Back link destination", postNavigationDefaults.backHref),
    pageTextField("projectsLabel", "Projects link label", postNavigationDefaults.projectsLabel),
    pageLinkField("projectsHref", "Projects destination", postNavigationDefaults.projectsHref),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seoMetadata",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      description: "The website shows the published post from this time. Keep embargoed content in drafts.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "updatedAt", title: "Updated at", type: "datetime" }),
    defineField({
      name: "isPlaceholder",
      title: "Sample post",
      type: "boolean",
      initialValue: false,
      description: "Keep test content off the public website and feeds.",
    }),
    ...socialFields(),
  ],
  preview: {
    select: { title: "title", subtitle: "publishedAt" },
  },
});
