# What Kamiyon Studio editors can change in Sanity

Read-only audit, 28 December 2026 in Manila.
This records the starting point at `0a8f6cc` plus the local game preview and partner updates.
All 20 URLs in the [live sitemap](https://kamiyonstudio.com/sitemap.xml) returned HTTP 200, as did the [feed](https://kamiyonstudio.com/feed.xml).
[Studio](https://kamiyonstudio.com/studio) reached Sanity sign-in.
The checks covered published HTML and data only.
They did not test authenticated forms, uploads, publishing or webhook delivery.

## Find the right document

The [published counts][counts] show 92 records in `c6ej1xoj/kamiyon`, including 17 services, four portfolio projects, four posts, nine team members, five partners and ten awards.
Home, About and Contact each have [two published documents][records].
Open the page directly in the [Studio menu](../sanity/structure.ts).
Only `homePage`, `aboutPage`, `contactPage` and `siteSettings` with matching document IDs feed the corresponding pages and settings.
The five [fixed service IDs](../sanity/schemaTypes/constants.ts) match the five allowed public slugs and all five have the placeholder flag set.

A field in a [Studio form](../sanity/schemaTypes/documents/) reaches readers only if the [GROQ projection](../lib/cms/groq.ts), [query](../lib/cms/queries.ts), [mapper](../lib/cms/mappers.ts) and page all use it.
The [website client](../sanity/lib/client.ts) reads the [published perspective](https://www.sanity.io/docs/content-lake/perspectives).
[Staging and production](../wrangler.jsonc) share the same dataset, so publishing a test edit can change the public site.

## Page inventory before changes

| Surface | Sanity controls | What still needs code or can surprise an editor |
| --- | --- | --- |
| [Header and footer](../components/layout/PageShell.tsx) | Site name, social links, footer copy, location, secondary button and a matching contact button. | [Navigation](../lib/config/navigation.ts), logos, legal labels, [form and email defaults](../lib/contact/channels.ts) and [site metadata](../app/(frontend)/layout.tsx) use code. [Settings](../lib/site-settings/shell-props.ts) only accept certain contact destinations. Footer marquee keywords have no visible output. |
| [Home](https://kamiyonstudio.com/) | Partners, projects, services, awards and search details. | The [opening](../components/sections/HeroBrand.tsx), section text and final invitation are fixed. [Home](../app/(frontend)/page.tsx) overrides three award results or selections and skips the saved invitation and [seven testimonial references][records]. |
| [Games](https://kamiyonstudio.com/games) and Home games | Portfolio supplies game projects and store buttons. Games filters for original game development work. | [Chapters](../components/sections/GameChapters.tsx) always add Chainy separately. Home favors VOCABU and Flappy Awie over the [saved order][records] and limits picks to two. The [Games introduction and metadata](../app/(frontend)/games/page.tsx), partnership, catalog link and some descriptions are fixed. |
| [Portfolio](https://kamiyonstudio.com/portfolio) and [project pages](https://kamiyonstudio.com/portfolio/debug-log) | [Portfolio](../sanity/schemaTypes/documents/portfolio.ts) supplies project facts, case studies, gameplay, credits, galleries, external links and search details. | [Listing copy](../components/sections/PortfolioListing.tsx), [section labels](../components/sections/CaseStudy.tsx) and filter labels are fixed. All four records [lack external links][records], so [catalog defaults](../lib/cms/fallbacks/project-links.ts) supply the play buttons. An explicit empty list removes them. |
| [Services](https://kamiyonstudio.com/services) and [details](https://kamiyonstudio.com/services/game-development) | Five titles, taglines, summaries, capabilities and search details. | [Exact seed matches](../app/(frontend)/services/service-content.ts) receive replacement copy. Editing one field can expose the older text elsewhere. [Service details](../components/sections/ServiceDetail.tsx) omit Body. [Process steps, first client project](../app/(frontend)/services/page.tsx) and [sample concepts](../components/sections/service-game-samples.ts) follow code. |
| [About](https://kamiyonstudio.com/about) | Mission, story sections, timeline, team records and search details. | [About](../app/(frontend)/about/page.tsx) restores defaults for an empty story and drops timeline entries without images. [Team cards](../components/sections/TeamGrid.tsx) override nine portraits and four roles. The opening title, mascot caption and team heading are fixed. |
| [Contact](https://kamiyonstudio.com/contact) | Introduction, channels, note, questions, answers and search details. | [Saved headline][records] reads “Let’s build something meaningful.” [Contact hero](../components/sections/ContactHero.tsx) displays “Ways to reach us” and fixes the form link and privacy copy. |
| [Blog](https://kamiyonstudio.com/blog) and [articles](https://kamiyonstudio.com/blog/how-we-made-eclipse-ggj-2026) | Titles, bylines, dates, body and sharing metadata. The search description doubles as the excerpt. | [Listing](../components/sections/BlogListing.tsx) and [article navigation](../app/(frontend)/blog/%5Bslug%5D/page.tsx) use fixed copy. Two [retired samples](../lib/cms/fallbacks/posts.ts) account for the difference between four records and two listed posts. |
| [Privacy](../app/(frontend)/privacy/page.tsx), [terms](../app/(frontend)/terms/page.tsx) and [missing pages](../app/(frontend)/not-found.tsx) | No page document. | Text, dates, links and search settings live in code. The privacy notice also uses the shared retention period. |

The local [preview selector](../lib/portfolio/game-preview.ts) maps five games to bundled frames, including the [replacement Chainy screenshot](../public/assets/game-previews/chainy.webp).
A newly uploaded project cover takes priority over the original catalog art.
[Partner logos](../components/sections/PartnersMarquee.tsx) similarly substitute two known files for contrast.
These local changes were reviewed separately from the deployment.

## Recommended handoff and acceptance checks

1. Give each page one menu entry and [group fields](https://www.sanity.io/docs/studio/field-groups) in page order.
   For [Studio 5](../package.json), [filter creation templates and duplicate actions](https://www.sanity.io/guides/singleton-document) for fixed records.
   Hide unused fields and label shared [references](https://www.sanity.io/docs/studio/reference-type) with every place they appear.
2. Populate missing fields from the approved visible copy, including award corrections, service text and game links.
   Preserve existing edits and intentional empty lists.
   Give Chainy one shared entry with its own links and ordered images, independent of Home’s portfolio selection.
   Review a [migration dry run](https://www.sanity.io/docs/content-lake/schema-and-content-migrations) before writing.
   The [seed script](../scripts/sanity/seed/run.ts) replaces whole documents.
3. In an isolated test dataset, change a heading, reorder and clear Home games, replace Chainy’s screenshot, edit a team photo and role, then change a service summary and body.
   Check the affected listings and details on mobile and desktop, including reduced motion.
   Confirm an invalid URL triggers [validation](https://www.sanity.io/docs/studio/validation) and a cleared selection stays empty.
   Check the shared form destination from the header, Contact and Services without submitting an inquiry.
4. Try a nonconfidential image as an editor.
   The [upload control](../sanity/components/r2AssetInput.tsx) needs a signed-in account, the correct [API origin](../sanity/studio-url.ts) and an [upload endpoint](../app/api/media/upload/route.ts) that accepts that origin and can write to R2.
   Verify the preview and alt text without entering storage keys.
5. Publish an isolated test project with social sharing off.
   Check the [cache webhook](../app/api/revalidate/route.ts), listing, detail, feed, search exclusion and unpublish behavior.
   The [fetch layer](../lib/cms/fetch.ts) also requests 60-second revalidation.
   Keep [publishing instructions](publishing.md) aligned with the deployed Studio and website.

[counts]: https://c6ej1xoj.api.sanity.io/v2026-07-21/data/query/kamiyon?perspective=published&query=%7B%22total%22%3Acount%28%2A%29%2C%22home%22%3Acount%28%2A%5B_type%3D%3D%22homePage%22%5D%29%2C%22about%22%3Acount%28%2A%5B_type%3D%3D%22aboutPage%22%5D%29%2C%22contact%22%3Acount%28%2A%5B_type%3D%3D%22contactPage%22%5D%29%2C%22services%22%3Acount%28%2A%5B_type%3D%3D%22service%22%5D%29%2C%22active%22%3A%2A%5B_type%3D%3D%22service%22%20%26%26%20slug.current%20in%20%5B%22game-development%22%2C%22product-development%22%2C%22ui-design%22%2C%22branding%22%2C%22community-events%22%5D%5D%7B_id%2CisPlaceholder%2C%22slug%22%3Aslug.current%7D%2C%22portfolio%22%3Acount%28%2A%5B_type%3D%3D%22portfolio%22%5D%29%2C%22team%22%3Acount%28%2A%5B_type%3D%3D%22teamMember%22%5D%29%2C%22partners%22%3Acount%28%2A%5B_type%3D%3D%22partner%22%5D%29%2C%22awards%22%3Acount%28%2A%5B_type%3D%3D%22award%22%5D%29%2C%22posts%22%3Acount%28%2A%5B_type%3D%3D%22post%22%5D%29%7D
[records]: https://c6ej1xoj.api.sanity.io/v2026-07-21/data/query/kamiyon?perspective=published&query=%2A%5B_type%20in%20%5B%22homePage%22%2C%22contactPage%22%2C%22aboutPage%22%2C%22post%22%2C%22portfolio%22%5D%5D%7B_id%2C_type%2Ctitle%2Cheadline%2C%22projects%22%3AportfolioItems%5B%5D-%3Etitle%2C%22awards%22%3Acount%28awards%29%2C%22testimonials%22%3Acount%28testimonials%29%2C%22links%22%3Acount%28externalLinks%29%2C%22slug%22%3Aslug.current%2CisPlaceholder%7D
