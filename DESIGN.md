---
name: Kamiyon Studio
description: A bright editorial portfolio with game screens on warm ivory.
colors:
  ivory: "#fffbf3"
  paper: "#f6f0e6"
  surface: "#fffefa"
  ink: "#201b1c"
  copy: "#574d4f"
  muted: "#6d5d62"
  rule: "#d6cbc3"
  sakura: "#ff7998"
  sakura-ink: "#a32450"
  blush: "#ffdee5"
  gold-ink: "#865d0a"
  charcoal: "#201013"
  gold: "#e9c080"
  light-sakura-ink: "#ff9aaf"
  partner-background: "#271f22"
  partner-sakura: "#ffadc0"
typography:
  display:
    fontFamily: "Geologica, sans-serif"
    fontSize: "clamp(3rem, 5vw, 5.25rem)"
    fontWeight: 680
    lineHeight: 1.01
    letterSpacing: "-.035em"
  emphasis:
    fontFamily: "Georgia, serif"
    fontSize: "1.07em"
    lineHeight: 1
  page-title:
    fontFamily: "Geologica, sans-serif"
    fontSize: "clamp(2.7rem, 6vw, 5.7rem)"
    fontWeight: 650
    lineHeight: 1.04
    letterSpacing: "-.035em"
  section:
    fontFamily: "Geologica, sans-serif"
    fontSize: "clamp(2.3rem, 4.7vw, 4.5rem)"
    fontWeight: 620
    lineHeight: 1.08
    letterSpacing: "-.035em"
  intro:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1rem, 1.2vw, 1.18rem)"
    fontWeight: 450
    lineHeight: 1.65
  action:
    fontFamily: "Geologica, sans-serif"
    fontSize: "1rem"
    fontWeight: 550
    lineHeight: 1.4
  preview-label:
    fontFamily: "Geologica, sans-serif"
    fontSize: ".92rem"
    fontWeight: 500
rounded:
  frame: "16px"
  action: "3rem"
  circle: "50%"
spacing:
  action-gap: "1.2rem"
  preview-gap: "1.25rem"
  work-column: "2rem"
  work-row: "2.5rem"
components:
  partner-strip:
    backgroundColor: "{colors.partner-background}"
    textColor: "{colors.ivory}"
    padding: "clamp(2.25rem, 4vw, 4rem) 0"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.action}"
    typography: "{typography.action}"
    padding: ".75rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.sakura}"
    textColor: "{colors.ink}"
  button-secondary:
    textColor: "{colors.ink}"
    rounded: "{rounded.action}"
    typography: "{typography.action}"
    padding: ".75rem 1.5rem"
  button-ghost:
    textColor: "{colors.sakura-ink}"
    rounded: "{rounded.action}"
    typography: "{typography.action}"
    padding: ".75rem 1.5rem"
  navigation:
    textColor: "{colors.ink}"
    padding: "12px 0"
  preview-control:
    typography: "{typography.preview-label}"
    textColor: "{colors.copy}"
  case-link:
    backgroundColor: "{colors.sakura}"
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    size: "46px"
  project-card:
    textColor: "{colors.ink}"
  contact-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: ".625rem .75rem"
---

# Design System: Kamiyon Studio

## Overview

**Creative North Star: "The Studio Portfolio"**

Large black type and warm ivory margins give each game screen room to stand out.
A single italic word in sakura ink brings playfulness to the opening line.

The visitor can read a short pitch, inspect the work and choose a next step without waiting for an animation.
Captions sit outside the artwork so even a busy game interface stays legible.

**Key Characteristics:**

- Warm reading surfaces with strong, closely spaced headings
- Real gameplay framed like a portfolio plate
- Rounded actions, fine dividers and generous space between projects

## Colors

### Primary

Use sakura for fills, selection bars and underlines.
Use blush for broad changes of background and sakura ink for interactive text on ivory.

**The Sakura Rule.** Keep small pink text dark on light pages and use light sakura ink on charcoal.

### Secondary

Keep the original gold laurel SVG for recognition.
Use gold ink for gold text inside the light content area.
The global gold and charcoal belong to the original dark palette.

### Neutral

Inside `#main-content`, ivory carries the page, paper backs image frames and surface fills form fields.
Use ink for titles and primary controls, copy for explanations, muted for hints and rule for dividers.
The menu panel and footer retain their own colors outside this scope.

## Typography

Geologica carries headings and controls.
Montserrat gives paragraphs a more open rhythm.
Use italic Georgia for the emphasized word in the display line.

- **Display** balances within 16ch on wide screens. At 920px and below it uses `clamp(2.65rem, 8.9vw, 4.4rem)` within 17ch.
- **Page titles** stay within 21ch when a paragraph follows. Section headings leave space for adjacent links.
- **Intro** runs to 46ch. Interior leads reach 60ch at 1.6 line height.
- **Actions and preview labels** use medium weights so controls remain distinct from captions.

## Layout

Center the portfolio at 90% width with a 1320px ceiling.
Split the opening into 0.94fr and 1.06fr with a 5% gap.
At 920px and below, place the actions before the preview and separate the columns vertically by 2.1rem.
Without a featured project, the opening uses one column.

Project columns fit automatically down to 19rem or the available width, whichever is smaller.
Services pair a heading with a wider list in a 1fr to 1.25fr grid.
At 767px and below, stack services with a 2rem gap and hide the direct header links.

## Elevation & Depth

The opening, project grid and service rows sit flat.
A blush band separates sections, while fine rules distinguish adjacent links.
The gameplay image reveals over 360ms and the work link arrow moves 4px over 200ms only when motion is welcome.

## Shapes

Clip gameplay at 1.75:1 and portfolio covers at 16:9.
Use the same soft corners on both.
Keep service rows square and separate them with a 1px rule.
Reserve the round pink case link for the compact arrow beside a project caption.

## Components

- **Navigation** pairs the wordmark with direct links and a burger button. Hover adds a 3px pink underline to direct links. Preserve the existing menu panel and footer.
- **Actions** pair a solid inquiry button with an underlined portfolio link. The primary fill turns pink on hover. Secondary buttons have an outline and share a blush hover fill with ghost buttons. Disabled buttons use 55% opacity.
- **Gameplay preview** shows named buttons only for multiple frames. Give each at least 44px of height and mark the pressed choice with a 3px sakura line. Announce changes politely and keep the project link accessible without switching frames.
- **Project cards** link the entire cover and caption. The title turns sakura ink on hover. When the cover is missing, show the title on a dark field and retain the visible caption.
- **Contact fields** use visible labels above a pale inset surface with a fine border. Keep submission errors in text and preserve the form’s feedback region.
- **Partner strip** sets full-color logos against a dark background with a pale pink heading and matching focus outlines. Keep the ivory pause or resume control at least 44px tall.
- **Recognition** returns to warm paper below the partner strip. Pair the golden laurels with the credited event and award. Keep the original vector artwork intact.

## Do's and Don'ts

### Do:

- **Do** keep a 3px sakura ink focus outline with a 4px offset on light content and header controls.
- **Do** keep the screenshot, project name and credit together at narrow widths.
- **Do** preserve the burger menu panel, golden laurels and footer.
- **Do** show four awards in editorial order, starting in one column, moving to two at 40rem and four at 80rem.
- **Do** keep partner logos unfiltered on the dark strip so their light lettering stays visible.

### Don't:

- **Don't** apply the light content overrides to the dark menu or footer.
- **Don't** require hover or motion to find a project, switch previews or start an inquiry.
- **Don't** substitute unrelated artwork for a missing project cover.
