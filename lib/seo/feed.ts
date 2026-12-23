import type { Portfolio, Post } from "@/lib/cms/types";
import { isPublicSlug } from "@/lib/cms/public-slug";
import { SITE_NAME } from "./constants";
import { PRODUCTION_CANONICAL_ORIGIN as origin } from "./site-url";
import { publicationUrl } from "@/lib/cms/publication";

type Publication = Post | Portfolio;

function xmlText(value: string) {
  return value.toWellFormed()
    .replace(/[^\u{9}\u{a}\u{d}\u{20}-\u{d7ff}\u{e000}-\u{fffd}\u{10000}-\u{10ffff}]/gu, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function renderFeed(documents: Publication[]) {
  const seen = new Set<string>();
  const now = Date.now();
  const entries = documents.flatMap((doc) => {
    const { _id, title, slug, publishedAt, seo } = doc;
    if (!_id || /^(drafts|versions)\./.test(_id) || seen.has(_id) ||
        !title.trim() || !isPublicSlug(slug.current) || seo.noIndex ||
        (doc._type === "portfolio" && doc.isPlaceholder)) return [];

    const time = publishedAt ? Date.parse(publishedAt) : 0;
    if (!Number.isFinite(time) || time > now) return [];
    seen.add(_id);
    return [{
      time,
      xml: `<item>
<guid isPermaLink="false">kamiyon:${xmlText(_id)}</guid>
<title>${xmlText(title)}</title>
<link>${publicationUrl(doc)}</link>
<description>${xmlText(seo.description || title)}</description>
${publishedAt ? `<pubDate>${new Date(time).toUTCString()}</pubDate>` : ""}
</item>`,
    }];
  });

  const items = entries.sort((a, b) => b.time - a.time).slice(0, 50);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${SITE_NAME} | Projects and news</title>
<link>${origin}</link>
<atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml" />
<description>Projects and updates from ${SITE_NAME}.</description>
<language>en</language>
${items.map((item) => item.xml).join("\n")}
</channel>
</rss>`;
}
