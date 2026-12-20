# UI context

Kamiyon makes original games and offers game development and creative design services.
Give players and prospective clients equally clear routes from the first screen.
The [project overview](project-overview.md#visitor-journeys) covers the visitor journeys.
Use the [build guide](WEBSITE-ESSENTIAL-CONTEXT.md) for publishing, integrations and performance targets.

## Visual system

Use Blossom Garden’s pink sky and animated branches across public pages.
Keep falling petals in the homepage hero and the footer.
Give Storybook chapters a cream background so gameplay, credits and actions stand out.
Keep illustrations clear of text, especially in articles, forms and legal pages.

- The [global tokens](../app/globals.css) define the palette, type scale, shadows and radii.
  Use the [Kamiyon theme](../app/themes/kamiyon.css) with Tailwind and Skeleton, and keep shared page styles in [studio.css](../app/%28frontend%29/studio.css).
- Use `--bg-primary` for the page, `--bg-secondary` for alternating bands and `--bg-surface` for raised surfaces.
  Pair `--text-primary` with `--text-secondary` for supporting copy.
- Use `--color-sakura-ink` for accents on light backgrounds and `--text-on-accent` for text on sakura fills.
  Reserve gold for details such as the award laurels.
  Check contrast against the lightest and darkest parts of each gradient.
- Headings, controls and body copy share the system sans-serif stack.
  Use `--font-display` and `--font-body`, both backed by `--font-sans`.
  Apply `.hand` to one accent word in the main headings to use the local Pacifico font.
  Express hierarchy through weight, size and spacing.
- Use the shared Button and Container components.
  Keep controls rounded, touch targets at least 44 × 44 CSS pixels and icon-only actions accessible by name.

## Navigation

[PageShell](../components/layout/PageShell.tsx) provides the skip link, header, main content and footer.
Link the [sakura logo](../public/logo.svg) and studio name to Home.
Preserve the artwork’s proportions and clear space.

The desktop header links to **Explore games**, **Services**, **Work** and **About**.
**Work** opens Portfolio, and **Start a project** opens Contact.
Keep the project link visible when the other links move into the menu on narrow screens.
The [full-screen menu](../components/ui/sterling-gate-kinetic-navigation.tsx) remains available at every width.
It uses the [primary navigation](../lib/config/navigation.ts) and expands Services to show published offerings.
Portfolio stays a single link.
Keep keyboard focus inside the open menu and return it to the trigger on Escape.

## Page patterns

| Surface | What visitors should find |
| --- | --- |
| Home | **Explore games** and **Our services** in the garden hero. Show studio partners immediately after the hero, then feature Chainy, VOCABU and Flappy Awie. Follow with services, awards and the project invitation. |
| Games | Chainy and original titles with platform, build status, play or download links when supplied, and links to project details. Keep the full itch.io catalog accessible even when no original games are listed. |
| Services | The [five offerings](gate0-services-taxonomy.md), process, a published commission when available and a link to send a brief. Detail pages explain deliverables and show relevant work. |
| Portfolio | Distinguish original titles from commissions, name the client where applicable and link each project to its own case study. |
| About | Kami-chan sketch, studio story, milestone timeline and team carousel with member details. |
| Contact | Short guidance for project briefs, contact channels, inquiry form, retry and email fallback, plus the FAQ. The separate **Get in touch** action in the menu and footer retains the Google Form. |
| Blog, privacy and terms | Readable text columns with clear headings, descriptive links and room for long titles. |

Keep the hidden About and testimonials sections available under [ADR-034 and ADR-035](DECISIONS.md).
Use published material for partner logos, client names, screenshots, quotes and awards.
Show a useful alternative when artwork is missing, such as game controls or team initials.
Follow the [studio voice](../docs/branding/tone-of-voice.md) and describe concrete actions in labels, errors and empty states.

## Characters and motion

Use the [local character artwork](../public/assets/characters/) for the studio and its collaboration.
[Kami-chan](../docs/branding/mascot-kami-chan.md) welcomes visitors among the blossoms in [HeroBrand](../components/sections/HeroBrand.tsx).
Keep her entire silhouette clear of the header, title and buttons as she moves.
Visitors can activate her greeting by keyboard or touch.

Use [GameChapters](../components/sections/GameChapters.tsx) on Home and Games.
Alternate artwork and text on wide screens and stack each chapter on phones.
Show Chainy and Cryptita Plays together beside the Android beta and hosted playtest links.
Credit AWS Student Builder Group - UPHSL in the Flappy Awie chapter on Home.
Use gameplay screenshots where available and label concept art clearly.

- Keep GSAP for scroll effects and existing Motion components for local transitions.
  The About timeline owns its scroll animation.
  Avoid a second reveal around it.
- For markup that depends on motion preferences, use [useReducedMotion](../hooks/useReducedMotion.ts) so server and client renders agree.
  Use [prefersReducedMotion](../lib/motion/reduced-motion.ts) inside effects or event handlers.
- Honor reduced motion on first load and show static lists for both marquees.
  Keep games and services between partners and recognition, and pause each row on hover or keyboard focus.

## Before shipping

Check [accessibility](../e2e/accessibility.spec.ts) and [both journeys](../e2e/publication.spec.ts) at phone and desktop widths.
Verify the header and mascot at 320 px, 390 px and tablet widths, including long labels and the still opening.
Check semantic headings, the skip link, visible focus, menu dismissal and modal focus restoration.
Use descriptive alternatives for meaningful images and empty alt text for decoration.
Use `rel="noopener noreferrer"` on links that open a new tab.
Keep text at WCAG AA contrast and convey state through more than color.
