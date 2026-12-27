import { defineQuery } from "next-sanity";
import { cache } from "react";

import { safeSanityFetch } from "./fetch";
import { legalDefaults, type LegalPage, type LegalPageType } from "./legal-defaults";
import { mapBlogBody, mapSeo } from "./mappers";

const legalPageQuery = defineQuery(/* groq */ `
  *[_type == $type && _id == $type][0]{title, accent, updated, body, seo}
`);

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value);
}

export const getLegalPage = cache(async (type: LegalPageType): Promise<LegalPage> => {
  const doc = await safeSanityFetch<Record<string, unknown>>(
    legalPageQuery, { type }, { tags: ["sanity", type] },
  );
  const defaults = legalDefaults[type];
  if (!doc) return defaults;
  const title = typeof doc.title === "string" ? doc.title.trim() : "";
  const accent = typeof doc.accent === "string" ? doc.accent.trim() : "";
  const body = mapBlogBody(doc.body);
  const seo = mapSeo(doc.seo);
  return {
    title: title || defaults.title,
    accent: title ? accent : accent || defaults.accent,
    updated: validDate(doc.updated) ? doc.updated : defaults.updated,
    body: body.length ? body : defaults.body,
    seo: {
      ...seo,
      title: seo.title.trim() || defaults.seo.title,
      description: seo.description.trim() || defaults.seo.description,
    },
  };
});
