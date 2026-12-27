# Website architecture

See the [build guide](WEBSITE-ESSENTIAL-CONTEXT.md) for the current stack and routes, and the [decision log](DECISIONS.md) for their history.

## Request paths

- Cloudflare serves the Next.js site through OpenNext.
  Public pages in `app/(frontend)` use [CMS queries](../lib/cms/queries.ts) and pass mapped records to the components.
  [SEO helpers](../lib/seo/) build metadata, structured data, the sitemap and the feed.
- Editors use the hosted Sanity Studio.
  Its upload input sends approved images to [the media endpoint](../app/api/media/upload/route.ts) for storage in R2.
  Publishing invokes [cache revalidation](../app/api/revalidate/route.ts).
  The [social webhook](../app/api/share/route.ts) runs separately.
- The [contact endpoint](../app/api/contact/route.ts) validates and forwards inquiries through Resend.

## Content resolution

The [fetch layer](../lib/cms/fetch.ts) propagates outages and configuration errors in deployed environments.
A missing document can return `null`.
An explicitly empty collection stays empty.
Keep [demo fallbacks](../lib/cms/fallbacks/resolve.ts) limited to local demos and tests.

The [demo portfolio](../lib/cms/fallbacks/portfolio.ts) includes a browser prototype, a Windows download and a client commission.
Sanity seed builders keep their original records.
Use the [editor guide](publishing.md) for live changes.
