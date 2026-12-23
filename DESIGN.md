---
name: Kamiyon Studio
description: Animated pink blossoms, plum type and illustrated game chapters on cream.
colors:
  sakura: "#df145a"
  sakura-ink: "#ae164d"
  gold: "#eba338"
  charcoal: "#371633"
  ivory: "#fff9ef"
  secondary-surface: "#ffe3ec"
  accent-surface: "#ffd1e3"
  card-surface: "#ffffff"
  text-on-accent: "#ffffff"
  secondary-text: "#67445b"
  muted-text: "#76546a"
  border: "#bc527847"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(52px, 7.15vw, 116px)"
    fontWeight: 900
    lineHeight: 0.99
    letterSpacing: "-0.035em"
  page-title:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6vw, 6.25rem)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.055em"
  section-title:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4.8vw, 4.875rem)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.055em"
  lead:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.05rem, 1.45vw, 1.25rem)"
    fontWeight: 500
    lineHeight: 1.6
  button:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(15px, 1.2vw, 18px)"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-0.025em"
rounded:
  button: "4rem"
  input: "16px"
  card: "16px"
  band: "32px"
  pill: "9999px"
spacing:
  gutter-mobile: "1rem"
  gutter-tablet: "1.5rem"
  gutter-desktop: "2rem"
  card-content: "1.5rem"
  intro-bottom: "clamp(2.25rem, 4.5vw, 4.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.sakura}"
    textColor: "{colors.text-on-accent}"
    rounded: "{rounded.button}"
    typography: "{typography.button}"
    padding: "1em 1.55em"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.button}"
    typography: "{typography.button}"
    padding: "1em 1.55em"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.sakura-ink}"
    rounded: "{rounded.button}"
    typography: "{typography.button}"
    padding: "1em 1.55em"
  contact-input:
    backgroundColor: "{colors.card-surface}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.input}"
    padding: "0.85rem 1rem"
  project-card:
    backgroundColor: "{colors.card-surface}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.card}"
  info-badge:
    backgroundColor: "{colors.accent-surface}"
    textColor: "{colors.sakura-ink}"
    rounded: "{rounded.pill}"
    padding: "0.25rem 0.75rem"
---

# Kamiyon Studio design system

Use the [Blossom Garden opening](components/sections/HeroBrand.tsx) and [Storybook game chapters](components/sections/GameChapters.tsx) as the visual references.
The [global tokens](app/globals.css) define the colors and type families.
[Public page styles](app/%28frontend%29/studio.css) set heading sizes, controls and layout.
The [UI guide](context/ui-context.md) covers each page, the characters and accessibility checks.

## Color and type

- Set plum text on cream or pale pink, with white labels on sakura buttons.
  Use deeper sakura ink for links and gold for details such as the award laurels.
- Pair heavy system sans with locally hosted Pacifico for a pink word in each main heading.
  Keep game titles, navigation, body text and controls in system sans.
  Give page titles up to 23 characters of measure and introductory paragraphs up to 56.
  Keep long article headings smaller so they fit narrow screens.
- Carry the pink sky and flowering branches across public pages.
  Use ten falling petals in the homepage hero and four in the footer.
  Keep moving decoration clear of text and controls.

## Layout and artwork

Use [Container](components/ui/Container.tsx) for standard page gutters and `.studio-wrap` for centered sections up to 1240 px wide.

Keep **Start a project** in the header and **Explore games** and **Our services** in the hero.
Frame Kami-chan with blossoms and rolling hills, keeping her full silhouette visible as she moves.
Show a still first view for reduced motion.
Stop a scrolling row on hover or keyboard focus.

On Home, connect the three games with a dotted path and omit chapter labels.
Alternate the illustrated pages and text on desktop, then stack each image above its credit, description and actions on mobile.
Keep gameplay previews legible and show the platform next to each build.
Give Chainy and Cryptita Plays space beside their joint project and both participation links.
Show the client’s name on commissioned projects.
If artwork is missing, use the title or verified controls.

## Components

- Use [Button](components/ui/Button.tsx) for actions.
  Give controls a visible keyboard focus indicator and a minimum height of 44 pixels.
  Keep disabled links and buttons inactive.
- Pair service titles with a short description, up to three capabilities and a link to the detail page.
  Use horizontal dividers and stack columns on small screens.
- Use 16-pixel corners for contact fields and project artwork.
  Keep form errors next to the relevant field and preserve the message through retries.
- Keep desktop links and the full-screen menu consistent.
  Return keyboard focus to the menu trigger on dismissal.
