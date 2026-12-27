# Kamiyon Studio website build guide

## 1. Scope

Use this guide for the current website stack, content model and release checks.
The [project overview](project-overview.md#visitor-journeys) describes the visitor journeys.
The [UI guide](ui-context.md) covers layout, navigation, characters and motion.
Use [company sources](../docs/) and approved CMS content for facts and public claims.
Never invent clients, awards, metrics, events or endorsements.

## 2. Product

Kamiyon Studio is a Filipino team based in Biñan City, Laguna.
Its marketing site serves players, clients, partners, educators, media and future hires.
Give **Explore games** and **Start a project** equal prominence under **Create. Play. Inspire.**
Let visitors reach a supported game build or describe a project without signing in.

Editors manage published content in [hosted Sanity Studio](https://kamiyon.sanity.studio).
The public site is [kamiyonstudio.com](https://kamiyonstudio.com).
Keep visitor accounts, dashboards, alternative CMS runtimes and additional analytics providers outside this scope.

## 3. Decisions and release responsibilities

- Preserve the [architecture decisions](DECISIONS.md) and [historical records](completed/README.md).
  Sections 13 and 14 below retain the original migration plans and ticket IDs for reference.
  Subsequent decisions and the current implementation supersede the old migration steps.
- Use [release gates and rollback](production-launch.md) and the [deployment runbook](deploy-runbook.md) for deployment.
  Check the [quality workflow](../.github/workflows/quality.yml) and [deployment workflow](../.github/workflows/deploy.yml) before changing how the site is built.
- Staging and production share published content.
  Keep staging read-only and avoid seeding test records into the shared dataset.
  Use the [editor guide](publishing.md) for publishing and social sharing.

## 4. Stack

| Layer | Current implementation |
| --- | --- |
| Framework | Next.js App Router, React and TypeScript in `app/(frontend)/`, `app/api/` and `components/` |
| Styles | Tailwind CSS, Skeleton and the Kamiyon tokens |
| CMS | Hosted Sanity Studio, published GROQ queries through `lib/cms` |
| Hosting | OpenNext on Cloudflare Workers, with separate staging and production environments |
| Storage | Cloudflare R2 buckets for media and incremental cache |
| Contact | Direct channels and the studio Google Form |
| Analytics | Cloudflare Web Analytics only |
| SEO | `lib/seo`, Sanity metadata, JSON-LD, sitemap, robots and RSS |
| Motion | GSAP and ScrollTrigger for scroll effects, existing Motion components for local transitions |
| Checks | ESLint, TypeScript, Vitest, Playwright and Knip for dependency review |

Use the [README](../README.md) for local commands and [package.json](../package.json) for versions.
Monitor Workers requests and R2 storage and operations against the free-tier budget.

## 5. Sanity and media

The Worker redirects `/studio` to the hosted Studio.
Editors sign in there and use the R2 input to upload through [the media route](../app/api/media/upload/route.ts).
The server verifies each editor’s authorization.
Keep credentials out of the Studio bundle.

Sanity stores structured content and asset references with keys or URLs, alt text, dimensions and media type.
R2 holds editorial files and the sunset film.
The logo, selected backgrounds and [character artwork](../public/assets/characters/) ship with the site.
Use [getCmsImageUrl](../lib/cms/image.ts) for permitted image sources.

## 6. Publishing and caching

The [CMS fetch layer](../lib/cms/fetch.ts) reads published data through the Sanity API with cache tags and time-based revalidation.
On a change, the authenticated [webhook](../app/api/revalidate/route.ts) expires the [relevant tags](../lib/cms/revalidate-tags.ts) so later requests can fetch fresh content.
Publishing content requires no new website deployment.
Schema changes require a hosted Studio release.

Use `APP_ENV=local` and `CMS_DEMO_CONTENT=true` for a local demo with typed fixtures.
Keep [fallbacks](../lib/cms/fallbacks/resolve.ts) restricted to demos and tests.
Preserve explicit empty arrays and propagate fetch failures.
Staging and production must never display sample content when a request fails.

## 7. Routes and content model

| Route | Purpose |
| --- | --- |
| `/` | Studio introduction, featured collaboration, selected projects, services, partners and recognition |
| `/games` | Original games from the portfolio, build links and the Chainy partnership with Cryptita Plays |
| `/services`, `/services/[slug]` | [Five established offerings](gate0-services-taxonomy.md), deliverables and project inquiry links |
| `/portfolio`, `/portfolio/[slug]` | Original games and client work with one case study per project |
| `/about` | Studio story, timeline and team |
| `/blog`, `/blog/[slug]`, `/feed.xml` | Studio updates, article pages and public RSS |
| `/contact` | Ways to reach us, Google Form link and FAQ |
| `/privacy`, `/terms` | Legal pages |
| `/studio` | Redirect to hosted Sanity Studio |
| `/motion-lab` | Public animation showcase, excluded from indexing |
| `/products`, `/products/[slug]`, `/community` | Archived routes that permanently redirect to Home |

Use [navigation](../lib/config/navigation.ts) for menu order, [dropdowns](../lib/config/nav-dropdowns.ts) for published service links and [sitemap entries](../lib/seo/sitemap-entries.ts) for indexing rules.

### Sanity documents

- [Studio structure](../sanity/structure.ts) groups settings, the Home, About and Contact pages, five services and the active collections.
  Keep [archived types](../sanity/schemaTypes/constants.ts) registered and read-only.
- `homePage` uses named references to partners, portfolio items, services, awards and testimonials.
  Keep the hidden testimonials and About fields under ADR-034 and ADR-035.
  The footer reads `siteSettings`.
- Use `portfolio` for original games and commissions.
  Games shows non-placeholder `original-ip` entries in `game-development`.
  Respect editor-provided store links and intentionally cleared link arrays.
  Keep one public project URL under Portfolio.
- Use `post` for updates.
  See the [blog schema](../sanity/schemaTypes/documents/blog.ts) for team bylines, images, Portable Text, dates, publication and SEO fields.
  Follow the [publishing checks](publishing.md) for projects and posts.

### Stable CMS interface

Preserve the [query exports](../lib/cms/queries.ts), [media resolution](../lib/cms/media.ts) and [taxonomy constants](../lib/cms/taxonomies.ts).
Retain the legacy product and community getters for archived routes.

## 8. Brand and UI

Carry the footer’s warm charcoal, ivory type, sakura accents and restrained gold details through the site.
Use the [global tokens](../app/globals.css) for charcoal (`#201013`), ivory (`#F8F8F8`), sakura (`#FF7998`) and gold (`#E9C080`).
Headings, controls and copy share a system sans-serif stack.
Follow the [UI guide](ui-context.md) for accessible color pairings, spacing, logo and mascot use.

## 9. Motion

Use native scrolling with the existing animation libraries.
Give each animated property one owner and honor reduced motion from first load.
Keep automatic playback pausable.
Follow the [character and motion instructions](ui-context.md#characters-and-motion).
Keep experiments in `/motion-lab`.

## 10. Contact and email

**Start a project** opens `/contact`.
**Send a message**, **Send a brief** and **Get in touch** open the same Google Form in a new tab.
Use [the public channels](../lib/contact/channels.ts) for the email fallback and [server configuration](../lib/contact/config.ts) for the receiving inbox.

The public Contact page no longer posts inquiries to the [contact API](../app/api/contact/route.ts).
That endpoint still validates input, checks the honeypot and limits requests.
[Delivery](../lib/contact/send.ts) requires Resend to accept the studio notification.
Visitor confirmation is a separate best-effort message.
Keep input and the submission ID on retry, and keep personal data out of logs.

## 11. Performance, a11y, SEO budgets

| Metric | Target |
| --- | --- |
| Lighthouse Performance | **≥ 95** |
| Lighthouse Accessibility | **100** |
| Lighthouse SEO | **100** |
| LCP | **< 2.5 s** |
| INP | **< 200 ms** |
| CLS | **< 0.1** |
| Approach | **Mobile-first** |

### Rules

- Use responsive images in modern formats and reserve preloading for likely largest contentful paint images.
- Default to Server Components and add client code only where interaction needs it.
- Keep the Studio redirect and Motion Lab out of the public sitemap.
  Staging and previews must stay out of search results.
- Verify the [accessibility and responsive checks](ui-context.md#before-shipping) and both visitor journeys in [Playwright](../e2e/).

### Quality scorecard (phase gates)

| Area | Score (0–5) | Gate notes |
| --- | --- | --- |
| Architecture clarity | | No Payload leftovers; OpenNext + Sanity + R2 |
| Content editor UX | | Publish updates site without deploy |
| Performance (CWV) | | Mobile field + Lighthouse |
| Accessibility | | Contrast on `#FF7998`, keyboard, reduced motion |
| SEO | | Metadata, sitemap, JSON-LD; lab/studio noindex |
| Design system fidelity | | Four brand colors and system typography |
| Motion restraint | | One owner per animated property; reduced-motion and pause verified |
| Test coverage | | Unit + E2E (incl. contact form) |
| Security | | Studio auth; Resend/R2/Sanity secrets; form rate limit |

---

## 12. Editor experience

Keep editorial changes available in Studio, including uploads, drafts, publication and withdrawal.
Verify a real publish and unpublish in an isolated environment before claiming the entire workflow works.
The [publishing guide](publishing.md) explains the separate authenticated social webhook, draft review, queueing and delivery receipts.

## 13. Historical architecture roadmap

The following phases and ticket statuses record earlier work.
For current operations, use the release references in §3.

### Phase A — Freeze (done)

Decisions in §3 locked.

### Phase B — Sanity scaffold

- Create new Sanity project/dataset; embed `/studio`.
- Schemas per §7; empty dataset.
- Keep Payload until Phase D.

### Phase C — Data layer swap (done 2026-07-23)

- `lib/cms` → Sanity + GROQ; R2 media URLs; fallbacks green.
- Tests/mocks updated.

### Phase D — Remove Payload

- Delete Payload deps/routes/schema; unwire `withPayload`.
- Env docs: Sanity + R2 + Resend + site URL.

### Phase E — Cloudflare OpenNext + R2 + webhooks — **done in-repo** (2026-07-30)

- OpenNext on Workers Free (staging + prod `*.workers.dev`); hosted Studio (ADR-007).
- R2 media + cache buckets; CDN domains Active; Studio upload API.
- Sanity webhook → revalidate (staging live; prod webhook after apex cutover).
- Cloudflare Web Analytics beacon (ADR-012; token build var still operator).
- Kinetic overlay nav site-wide (ADR-008). Closeout: ADR-022 + [`completed/2026-07-30-phase-e-cloudflare-opennext.md`](https://github.com/Kamiyon-Studio/kamiyon-studio-website/blob/997e0d9735d7b0774658930fb000131502165ef8/context/completed/2026-07-30-phase-e-cloudflare-opennext.md).
- **Remaining:** WS4b apex DNS → Worker (operator) — see [`dns-cutover-guide.md`](./dns-cutover-guide.md).

### Phase F — Production surfaces

- ~~Nav: Products + Community~~ done (cleanup).
- ~~Fonts / brand hex / Framer+Lenis removal~~ done (cleanup).
- ~~T14 CF Web Analytics snippet~~ done in-repo (token ops pending).
- Blog frontend (T9).
- Contact form + Resend live path (T8 in-repo; domain verify + Worker secrets still ops).
- Lighthouse/CWV gates; E2E (T15); scorecard → launch.
- QA polish streams: see [`progress-tracker.md`](./progress-tracker.md) + [`QA-Report.md`](./QA-Report.md).

---

## 14. Historical refactor tickets

| ID | Ticket | Priority |
| --- | --- | --- |
| T1 | Scaffold Sanity project; Studio hosted (ADR-007) — `/studio` redirects | P0 — **done** (hosted 2026-07-24) |
| T2 | Schema parity (§7) including blog/author/category/tag | P0 |
| T3 | Swap `lib/cms` to Sanity + GROQ; keep public API + fallbacks | P0 — **done** (2026-07-23) |
| T4 | R2 media model + Studio upload + `getMediaUrl` | P0 — **done** (2026-07-30) |
| T5 | OpenNext Cloudflare deploy + env docs (free tier) | P0 — **done** (Workers Free; ADR-022) |
| T6 | Sanity webhook → `revalidateTag` / path revalidation | P0 — **done** (staging live; prod after WS4b) |
| T7 | Delete Payload runtime and deps | P0 — **done** (2026-07-21 cleanup) |
| T8 | Contact form API + Resend + external links UI (interim: Google Form CTA) | P1 |
| T9 | Blog listing/detail UI (reading time, related, SEO) | P1 |
| T10 | Remove Framer Motion + Lenis from main site | P1 — **done** (2026-07-21 cleanup) |
| T11 | Apply Geologica + Montserrat; remove Beaufort/Poppins | P1 — **done** (2026-07-21 cleanup) |
| T12 | Apply locked brand hex tokens (`#FF7998`, etc.) | P1 — **done** (2026-07-21 cleanup) |
| T13 | `/motion-lab` + `/studio` `noindex` | P1 — motion-lab done; studio verify at deploy |
| T14 | Cloudflare Web Analytics snippet | P1 — **done** (beacon; build token operator) |
| T15 | Expand E2E (nav, blog, contact form) | P2 |
| T16 | Primary nav: include Products + Community; update tests | P1 — **done** (2026-07-21 cleanup) |
| T17 | Editor Studio training / desk polish | P2 |
| T18 | Free-tier usage monitoring (Workers/R2/builds) | P2 |

---

## 15. References

Use the [UI guide](ui-context.md) for current page behavior and [code standards](code-standards.md) for implementation conventions.
The [progress tracker](progress-tracker.md) and [decision records](DECISIONS.md) provide history.
Use the [company documents](../docs/) when editing claims or brand copy.

## 16. Environment variables

Use [.env.example](../.env.example) for local configuration and [wrangler.jsonc](../wrangler.jsonc) for Worker bindings and environment-specific settings.
Set public variables at build time.
Keep server credentials in the correct environment and out of version control.
See the [deployment runbook](deploy-runbook.md) for Sanity, R2, email and analytics setup and the [publishing guide](publishing.md) for Buffer secrets.
