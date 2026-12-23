# Release audit and checklist

14 December 2026 • Kamiyon Studio • Next.js, Sanity and Cloudflare

This records the observed baseline and the candidate changes.
Use the [research notes](website-production-research.md) for the supporting sources and the [editor guide](publishing.md) for account setup.
The checks below distinguish code verification from external delivery and legal review.

## Findings

| Priority | Observed | Candidate change or release check |
| --- | --- | --- |
| High | The live site's 19 sitemap links returned 200, yet the privacy notice and generic social preview returned 404. Two published posts contained sample text. | Add the notice, terms, durable preview and RSS, suppress seed content without deleting records, and verify the sitemap, pages, schema, previews and redirects after deploy. |
| High | The older scheduled SEO workflow failed in setup. Staging already had a pnpm setup fix. | Retain the fix, build Studio and the Linux adapter during Quality, validate release URLs and run the production check weekly. |
| High | The production dependency audit initially reported seven critical and 68 high findings. | Upgrade Next.js, React and release tooling, pin affected dependencies and check the frozen lockfile. The new production dependency audit reported zero critical or high findings and seven moderate findings in Sanity dependencies (`uuid`, `minimatch`, `css-what`). Review with the next Sanity update. |
| High | A working Google Form and routed inbox do not prove delivery from Resend. | Keep contact alternatives visible during failure. Verify the actual production sender domain and an authorized end-to-end message before relying on the form. |
| Medium | The Eclipse table widened a 320 px viewport to 336 px. The earlier footer obscured links, and About and Services had contrast or accessible-name failures. | Let the table wrap, keep footer controls in document flow, match labels to visible text and exercise phone and keyboard paths. |
| Medium | Shared Sanity documents included sample awards and services with a legacy preview flag. | Exclude sample awards, partners, projects and posts. Keep the five established service offerings and show their editorial badge only during development. Review copy and rights in Studio before launch. |
| Medium | Cross-posting required separate manual entries. | One opt-in webhook per published item sends to Buffer. Test with mocked providers and start with drafts. External delivery requires account connection. |
| Medium | All four game records lacked outbound links despite working pages in the [studio catalog](https://kamiyon-studio.itch.io/). | Provide a play or download action. A Studio links array controls the destinations when present. |

## Standards

The independent standards review identified four standards findings and two maintenance concerns against the staging baseline.

- A malformed first text block could stop the blog listing, sitemap and feeds.
  Validate the spans at the CMS boundary and test malformed input through the query layer.
- Legacy sample matching duplicated two fixtures and missed eight.
  Match the complete seed collection by stable ID and first paragraph, with coverage for edited records.
- The retention period needed a documented operating process.
  The procedure below still requires an owner.
- The announcement query lacked mocked integration coverage.
  Tests now exercise projects, posts, missing records and cache settings.
- The blog listing and article duplicated date formatting.
  Both now share the same Manila date formatter.
- RSS and Buffer duplicated URL selection and captions.
  They now share publication URLs and only the social workflow reads captions.

## Spec

The independent requirements review identified seven concerns.

- Release checks now exercise the two retired article URLs and exclude the samples from listings, RSS and sitemap.
- Explicit social rejections allow a retry on just that channel.
  An uncertain delivery remains pending.
- The malformed article issue above affected availability.
  The query regression test covers the failure.
- The deployment check now respects intentionally excluded detail pages while requiring consistency with the sitemap.
- The five active services were checked against the studio taxonomy.
  Partner records were all unflagged when checked.
  Review the remaining service copy in Studio.
- The proposed 12-month policy needs real inbox and Forms cleanup.
- A second social feed exposed captions and duplicated distribution.
  It was removed in favor of a single public RSS feed and a separate authenticated webhook.

Of six standards findings, the highest risk was the CMS crash.
Of seven requirements findings, the highest risks were content availability and uncertain delivery.

## Release gates

1. Record the current Worker versions, deployed commits and hosted Studio version.
   Confirm Quality passes on Node 22, including the Linux adapter build.
   The protected `staging` branch requires an approved pull request and a separate environment review.
2. After staging deployment, check [staging](https://kamiyon-studio-website-staging.limosnerosherwin.workers.dev).
   Confirm pages send `X-Robots-Tag: noindex`, the sitemap is empty, and robots disallow indexing.
   Execute `node scripts/seo/verify-release.mjs staging` to repeat the automated checks.
   Inspect projects, blog, legal pages, menu, team portraits, partner logos and service galleries on a phone.
   Check that Send a message and Send a brief open the same studio Google Form in a new tab.
   Keep direct email and social channels available.
   Do not seed test records in the shared dataset.
3. Confirm the studio’s data practices below, analytics configuration, image rights and sender configuration.
   Inspect actual canonical media URLs and confirm the underlying production R2 objects exist.
   The original 14 December audit found five partner and nine About assets on staging storage.
   The updated site serves the nine team portraits and the ivory-background DEVCON Laguna and Avalanche Team1 variants locally.
   On 21 December the current GN Club, Cryptita Plays and UPHSL Game Developers Club logo URLs served image data on `media-staging.kamiyonstudio.com` and returned 404 at the equivalent production paths.
   Keep the staging originals accessible through promotion.
   Before removing any staging objects, verify all CMS references and copy the required assets to production, update the references and recheck the actual page images.
   Recheck Home and About before retiring any staging objects.
   Check signed-out public pages, including social previews, before changing storage or disabling an alternate hostname.
4. Promote the reviewed staging commit by pull request to `main`.
   The current rules require an up-to-date successful **Deploy (staging)** check, a staging deployment and an approval.
   The production environment also requires reviewer approval.
   Use the [deployment workflow](../.github/workflows/deploy.yml) and keep secrets in the matching environment or Worker.
5. After Worker approval and deploy, publish the matching hosted Studio with `SANITY_STUDIO_API_ORIGIN=https://kamiyonstudio.com` and `pnpm sanity:deploy` from the approved commit.
   Test an authorized image upload and publication with a real, approved item.
   Verify the listing, detail page, sitemap and feed change after publish, edit and withdrawal.
   Check Sanity’s cache webhook delivery log.
   Follow the [Buffer steps](publishing.md) separately.
6. Repeat `node scripts/seo/verify-release.mjs production`.
   Inspect the apex and www redirect, Google Search Console coverage, sample pages and the actual Cloudflare bot rules.
   Review field performance once traffic permits.
   A passing markup check cannot guarantee indexing, AI citations or real-user performance.

**Recovery** If a post-deploy check fails, the new Worker may already be serving traffic.
Pause promotion, inspect the deployed version, and use an approved Cloudflare rollback to the recorded compatible version if necessary.
Restore Studio separately if it changed.
A rollback does not revert Sanity edits, R2 objects or Buffer posts.
Disable the social webhook and pause the Buffer queue when investigating delivery.
Preserve the private receipt prefix described in the editor guide.

## Contact and privacy operations

- Use `contact@kamiyonstudio.com` for public inquiries and privacy requests.
  Confirm the controller’s legal identity, location, privacy contact and any applicable data protection officer or registration duties with a Philippine privacy professional.
  Check the [NPC notice guidance](https://privacy.gov.ph/the-right-to-be-informed/) against the final website and the linked Google Form.
  Ensure the external form links to the same notice before collection.
- Adopt a 12-month maximum from the last exchange for ordinary inquiries, a studio policy choice.
  Assign an inbox owner to label these separately, record the last exchange and remove records before expiry.
  Review Gmail, Forms, any linked Sheets and exports together each month, including items due before the next review.
  Delete corresponding copies and empty affected trash where appropriate.
  Retain only what is needed for active agreements, legal duties or disputes and document the exception.
  Log the review date and count without retaining message contents.
  If the process differs, correct the notice before launch.
- Restrict access to staff who need it.
  Verify identity proportionately, locate relevant records across providers, handle corrections, objections, access or erasure requests and document the response.
  Review providers’ own log retention separately.
- Verify the effective `CONTACT_FROM_EMAIL` in Resend, sender authentication and Worker settings, including the server-side destination.
  Cloudflare inbound routing alone cannot authenticate outgoing messages.
  Use Resend test recipients in isolation first.
  Only with authorization, confirm delivery to both the studio and a controlled visitor inbox, reply routing and duplicate prevention.
  No real email or social post is needed in automated tests.

## Keep the operating cost small

Keep one CMS, one RSS feed and three optional Buffer destinations.
Skip a second CMS, custom posting dashboard, separate AI-only site, bulk AI pages and extra polling service.
Reassess consent controls before adding marketing trackers or embeds.
Add product-specific privacy, purchasing, refund or community terms when the relevant app, sales channel or community collects data or handles transactions.
The website notice and terms cover this site only.
