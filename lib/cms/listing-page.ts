import { cache } from "react";
import { safeSanityFetch } from "./fetch";
import { cardProjection, mapCards } from "./page-cards";
import { listingDefaults, pageAction } from "./page-copy";
import type { CmsImage, SeoMetadata } from "./types";

type ListingName = keyof typeof listingDefaults;
type Fields = {illustration?: CmsImage; cards?: unknown; seo?: SeoMetadata};

async function readListing<Name extends ListingName>(name: Name) {
  const defaults = listingDefaults[name];
  const page = await safeSanityFetch<Partial<(typeof listingDefaults)[Name]> & Fields>(
    `*[_id == $name && _type == $name][0]{
      title,accent,description,illustration,action,seo,empty,noMatches,back,viewProject,
      ${cardProjection}
    }`, { name }, { tags:["sanity",name,"portfolio"] },
  );
  const value = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof typeof defaults)[]) {
    const field = page?.[key];
    if (typeof field === "string" && field.trim()) Object.assign(value, { [key]: field.trim() });
  }
  if (name === "portfolioPage" && page && "back" in page) {
    Object.assign(value, { back: pageAction(page.back as typeof listingDefaults.portfolioPage.back, listingDefaults.portfolioPage.back) });
  }
  return { ...value, action: pageAction(page?.action, defaults.action), illustration: page?.illustration,
    seo: (page?.seo ?? defaults.seo) as SeoMetadata, cards: page ? mapCards(page.cards) ?? [] : undefined };
}

export const getListingPage = cache(readListing);
