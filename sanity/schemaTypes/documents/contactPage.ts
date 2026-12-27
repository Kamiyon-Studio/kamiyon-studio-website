import { defineField, defineType } from "sanity";
import { contactDefaults } from "@/lib/cms/people-pages";
import { pageLinkField, pageTextField } from "./pageFields";

export const contactPage = defineType({
  name: "contactPage",
  title: "Contact Page",
  type: "document",
  fields: [
    defineField({ name: "headline", title: "Headline", type: "string", validation: (r) => r.required() }),
    pageTextField("headlineAccent", "Heading in handwriting", contactDefaults.headlineAccent),
    defineField({ name: "intro", title: "Intro", type: "text", validation: (r) => r.required() }),
    pageTextField("formLabel", "Form button label", contactDefaults.formLabel),
    pageLinkField("formHref", "Form destination", contactDefaults.formHref),
    defineField({ name: "formNote", title: "Note about the form", type: "string", initialValue: contactDefaults.formNote }),
    pageTextField("privacyLabel", "Privacy link label", contactDefaults.privacyLabel),
    pageLinkField("privacyHref", "Privacy destination", contactDefaults.privacyHref),
    pageTextField("faqLabel", "FAQ link label", contactDefaults.faqLabel),
    pageLinkField("faqHref", "FAQ destination", contactDefaults.faqHref),
    defineField({
      name: "channels",
      title: "Channels",
      description: "Email appears first. The remaining channels use this order.",
      type: "array",
      of: [{ type: "contactChannel" }],
    }),
    pageTextField("unavailableLabel", "Unavailable channel label", contactDefaults.unavailableLabel),
    defineField({ name: "ctaNote", title: "Invitation below contact channels", type: "text" }),
    pageTextField("faqHeading", "FAQ heading", contactDefaults.faqHeading),
    pageTextField("faqAccent", "FAQ heading in handwriting", contactDefaults.faqAccent),
    defineField({
      name: "faq",
      title: "FAQ",
      type: "array",
      of: [{ type: "faqItem" }],
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seoMetadata",
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Contact Page" }),
  },
});
