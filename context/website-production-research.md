# Kamiyon Studio website launch criteria

Research and recommendations, 14 December 2026.
These checks describe what to verify before release.
They do not establish live account configuration, accessibility conformance, search ranking or message delivery.

## Two visitor journeys to protect

The [studio overview](../docs/README.md) describes both client services and original games.
Test both journeys from the home page on a phone and with a keyboard.

- **Players** can open a project, understand its status and platforms, and reach a working play, download or store link when available.
  For unreleased work, show the actual status and a related update if one exists.
- **Clients** can find a relevant service, see what the studio contributed to an example, and send an inquiry.
  Check the [external form and public channels](../lib/contact/channels.ts) signed out, including the destination after redirects.
  Also exercise the [website contact form](../app/api/contact/route.ts) with invalid input, a failed send, a retry and a successful send.

Verify the [Resend sending domain](https://resend.com/docs/dashboard/domains/introduction) and use [test recipients](https://resend.com/docs/dashboard/emails/send-test-emails) for delivery and bounce simulations.
For an authorized live test, confirm receipt in the studio inbox and the visitor’s inbox.
Resend distinguishes [API acceptance from delivery to the receiving mail server](https://resend.com/docs/webhooks/event-types).

Before collecting inquiries, review the [contact notice](../app/%28frontend%29/privacy/page.tsx) and external form against the [Philippine National Privacy Commission’s guidance](https://privacy.gov.ph/the-right-to-be-informed/).
Have the owner confirm the controller and contact details, data collected, purpose, processing basis and method, recipients, actual retention period and rights process.
The proposed policy gives ordinary inquiries 12 months from the last exchange.
Confirm the studio can carry this out across all copies before publishing it.

## Search, AI and link previews

- Give each public item a [crawlable link with descriptive text](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) and one [canonical HTTPS URL](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
  Keep the [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) limited to indexable canonical pages and omit `lastmod` unless it reflects a meaningful change.
- Put the studio’s identity, work, role, dates and contact options in readable text.
  Google applies ordinary SEO to its [AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) and ignores `llms.txt` for ranking.
  For ChatGPT search, allow `OAI-SearchBot` on public pages and check access from its [published IP ranges](https://developers.openai.com/api/docs/bots).
  Decide on `GPTBot` training separately.
  Inspect the deployed `robots.txt` because [Cloudflare can add rules](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/).
- Google must be able to fetch a public page to see [`noindex`](https://developers.google.com/search/docs/crawling-indexing/block-indexing).
  For a public motion lab, permit crawling and return `noindex`.
  Protect private previews with [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).
- Match [structured data to visible facts](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).
  Use [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization) with the studio logo and verified profiles, and [BlogPosting](https://developers.google.com/search/docs/appearance/structured-data/article) with the actual byline and dates.
  Use [VideoGame](https://schema.org/VideoGame), [CreativeWork](https://schema.org/CreativeWork) or [Service](https://schema.org/Service) only where the subject fits.
  Check deployed examples with [Search Console](../docs/SEO.md).
- Inspect the [Open Graph](https://ogp.me/) title, type, canonical URL, image and image description on an article and a project.
  Fetch each image signed out and preview the shared link on the intended platform.

## One editorial workflow

Use [portfolio entries](../sanity/schemaTypes/documents/portfolio.ts) for projects and [posts](../sanity/schemaTypes/documents/blog.ts) for news and devlogs.
Keep website publishing independent of social distribution.
The [studio’s social policy](../docs/marketing/social-media.md) calls for client permission and channel-specific presentation.

1. Include only approved, published, public items in an automation feed.
   Exclude drafts, future dates and the existing backlog by default.
   Keep the original publication time, URL and [RSS GUID](https://www.rssboard.org/rss-specification) stable through edits.
   For a non-URL document identifier, use `isPermaLink="false"`.
2. Use [Buffer Free](https://buffer.com/pricing) with one channel for each of Facebook, X and LinkedIn.
   [Buffer provides API access](https://support.buffer.com/articles/using-buffers-api-GtIYIQilz5) so one Sanity webhook can create [drafts](https://developers.buffer.com/examples/create-draft-post.html) without a separate paid scheduler.
   Test one channel in draft mode, repeat the webhook and edit the source.
   Confirm there is still exactly one draft.
   Enable automatic queueing only for channels approved by the studio.
3. Check the schedule, destination account and [media URL availability through publication](https://support.buffer.com/articles/troubleshooting-buffers-api-VgBuQXUCDI).
   On failure, inspect the queue before retrying.
   If an article is withdrawn, check for queued posts separately.
4. [Sanity can deliver events more than once](https://www.sanity.io/docs/content-lake/webhooks).
   Record each document and destination pair so later edits cannot trigger a second post.
   Keep the [cache refresh endpoint](../app/api/revalidate/route.ts) independent.

## Release evidence

- Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/).
  Check focus visibility, keyboard navigation, form errors, alternative text, 320 CSS pixel reflow, regular text contrast of 4.5 to 1 and 24 by 24 CSS pixel targets where applicable.
  Honor reduced motion and offer a pause, stop or hide control for nonessential information that starts moving automatically beside other content for over five seconds.
  Include [manual evaluation](https://www.w3.org/WAI/test-evaluate/) alongside automated checks.
- Track the [project budgets](./WEBSITE-ESSENTIAL-CONTEXT.md) and compare real mobile and desktop visits separately.
  Good [Core Web Vitals](https://web.dev/articles/vitals) at the 75th percentile are LCP ≤ 2.5 seconds, INP ≤ 200 milliseconds and CLS ≤ 0.1.
  Record missing field data separately from lab scores.
- Set [public Next.js variables at build time](https://nextjs.org/docs/app/guides/environment-variables) for each environment and keep credentials in [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/).
  Run [OpenNext preview](https://opennext.js.org/cloudflare/get-started) and follow the [deployment runbook](./deploy-runbook.md).
  Verify publishing, editing and withdrawing an approved test item refresh its listing, detail page, feed and sitemap through [cache revalidation](https://opennext.js.org/cloudflare/caching).
  Use an isolated dataset for synthetic tests.
- Confirm the custom domain before disabling the duplicate production [`workers.dev` URL](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).
  Record the previous Worker version and check data compatibility before [rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).
  Rolling back code leaves connected storage unchanged.

**Defer** a second CMS for news, a separate AI-only site, custom integrations for every network and an on-site store until real publishing volume, visitor needs or sales justify the added work.
