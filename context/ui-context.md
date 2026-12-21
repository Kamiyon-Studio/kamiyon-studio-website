# UI context

Kamiyon makes original games and offers game development and creative design services.
Give players and prospective clients equally clear routes from the first screen.
The [project overview](project-overview.md#visitor-journeys) covers the visitor journeys.
Use the [build guide](WEBSITE-ESSENTIAL-CONTEXT.md) for publishing, integrations and performance targets.

## Visual system

Use Blossom Garden’s pink sky across public pages.
Keep animated branches and falling petals on the homepage, including petals in its footer.
On inner pages, confine the static garden to the opening so it cannot cover the footer.
Use [PageOpeningHero](../components/sections/PageOpeningHero.tsx) for the illustrated introductions and [inside.css](../app/%28frontend%29/inside.css) for their shared layout.
Keep the introduction brief and use motion for interaction feedback after it settles.
The [team carousel](../components/ui/TeamMarquee.tsx) on About holds each arrangement for two seconds before advancing one portrait.
It pauses for hover, focus, touch and open bios.
Keep manual controls available when reduced motion disables automatic changes.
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
Open external websites in a new tab, including game artwork that leads off-site.
Leave internal navigation in the current tab and let email links open the visitor’s mail app.

## Page patterns

| Surface | What visitors should find |
| --- | --- |
| Home | **Explore games** and **Our services** in the garden hero. Show studio partners immediately after the hero, then feature Chainy, VOCABU and Flappy Awie. Follow with services, awards and the project invitation. |
| Games | Chainy and original titles with platform, build status, play or download links when supplied, and links to project details. Keep the full itch.io catalog accessible even when no original games are listed. |
| Services | The [five offerings](gate0-services-taxonomy.md), process, a published commission when available and a link to send a brief. Detail pages show a short process summary, a single row of capabilities and a gallery of illustrated samples. |
| Portfolio | Distinguish original titles from commissions, name the client where applicable and link each project to its own case study. |
| About | Kami-chan sketch, studio story, milestone timeline and a level row of ink portraits under one shrine roof. Each portrait opens a profile. |
| Contact | Lead with **Ways to reach us**. Show the studio’s channels and **Send a message** before the FAQ. This action and **Send a brief** use the same Google Form as **Get in touch**. |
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
- Honor reduced motion on first load and show static lists for the two homepage marquees.
  Keep games and services between partners and recognition, and pause each row on hover or keyboard focus.

## Before shipping

Check [accessibility](../e2e/accessibility.spec.ts) and [both journeys](../e2e/publication.spec.ts) at phone and desktop widths.
Verify the header and mascot at 320 px, 390 px and tablet widths, including long labels and the still opening.
Check semantic headings, the skip link, visible focus, menu dismissal and modal focus restoration.
Scroll to the footer and confirm its links are visible on a phone and on desktop.
The [smoke tests](../e2e/smoke.spec.ts) check that the backdrop ends before the footer and that inner pages avoid continuously looping animations.
Check that the partner marks remain legible on ivory.
The supplied dark DEVCON Laguna and red Avalanche Team1 variants replace only the two original white uploads in the standalone row.
An editor can replace either logo by publishing a new asset.
Use descriptive alternatives for meaningful images and empty alt text for decoration.
Use `rel="noopener noreferrer"` on links that open a new tab.
Keep text at WCAG AA contrast and convey state through more than color.
