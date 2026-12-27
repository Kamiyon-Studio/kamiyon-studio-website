import { defineField, defineType } from "sanity";

import { R2AssetInput } from "../../components/r2AssetInput";

/** Structured R2 media reference — no binary stored in Sanity. */
export const r2Asset = defineType({
  name: "r2Asset",
  title: "Image",
  type: "object",
  components: {
    input: R2AssetInput,
  },
  fields: [
    defineField({
      name: "key",
      hidden: true,
      title: "R2 object key",
      type: "string",
      description: "Object key in the R2 bucket (Phase E upload flow).",
    }),
    defineField({
      name: "url",
      title: "Public URL",
      type: "string",
      hidden: true,
      validation: r => r.custom(value => !value || /^\/assets\/[^\\]+$/.test(value) || value === "/logo.svg"
        || /^https:\/\/media(?:-staging)?\.kamiyonstudio\.com\//.test(value) || "Choose a website image."),
    }),
    defineField({ name: "alt", title: "Alt text", type: "string" }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
    defineField({ name: "mimeType", title: "MIME type", type: "string", hidden: true }),
    defineField({ name: "width", title: "Width", type: "number", hidden: true }),
    defineField({ name: "height", title: "Height", type: "number", hidden: true }),
  ],
});
