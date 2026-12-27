import { PRODUCTION_CANONICAL_ORIGIN } from "@/lib/seo/site-url";
import type { Portfolio, Post } from "./types";

export const postNavigationDefaults = {
  navigationLabel: "More from the studio",
  backLabel: "All studio news",
  backHref: "/blog",
  projectsLabel: "Explore our projects",
  projectsHref: "/portfolio",
};

export function publicationUrl(doc: Portfolio | Post) {
  const section = doc._type === "post" ? "blog" : "portfolio";
  return `${PRODUCTION_CANONICAL_ORIGIN}/${section}/${doc.slug.current}`;
}

const publishedDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  dateStyle: "long",
});

export function formatPublishedAt(publishedAt: string) {
  const time = Date.parse(publishedAt);
  return Number.isFinite(time) ? publishedDate.format(time) : null;
}
