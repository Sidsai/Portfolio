---
name: "Siddharth Raw Brutalist"
description: "A raw neo-brutalist design system pairing stark charcoal-black ink, concrete paper, and electric industrial yellow with Climate Crisis display type, Geist sans, and Geist Mono for a 50/50 balanced Management + AI Engineering portfolio."
---

## Overview

**Siddharth Raw Brutalist** rejects polite SaaS templates in favor of **raw neo-brutalism**: zero-radius geometry, thick 2px solid black structural rules, hard offset ink shadows, and a strict 50/50 split between **Product & Delivery Management** and **AI & Backend Engineering**. Every surface, border, and interaction feels physical, immediate, and unapologetically direct.

## Colors

The palette pairs **Charcoal Ink** (`#111314`) and **Concrete Paper** (`#F9F9FA` / `#FFFFFF`) with **Deep Crimson** (`#A62C37`) for primary editorial accents and **Misty Grey-Blue** (`#DBE4E6`) for secondary architectural surfaces.

```yaml
colors:
  light:
    primary: "#111314"
    on-primary: "#FFFFFF"
    primary-container: "#A62C37"
    on-primary-container: "#FFFFFF"
    secondary: "#576062"
    on-secondary: "#FFFFFF"
    secondary-container: "#DBE4E6"
    on-secondary-container: "#111314"
    tertiary: "#004C42"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#006659"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9F9FA"
    on-background: "#1A1C1D"
    surface: "#F9F9FA"
    surface-dim: "#DADADB"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F3F4"
    surface-container: "#EEEEEF"
    surface-container-high: "#E8E8E9"
    surface-container-highest: "#E2E2E3"
    on-surface: "#1A1C1D"
    surface-variant: "#DBE4E6"
    on-surface-variant: "#2F3132"
    outline: "#111314"
    outline-variant: "#111314"
    inverse-surface: "#111314"
    inverse-on-surface: "#F1F0F2"
    inverse-primary: "#FFB3B3"
  dark:
    primary: "#FFB3B3"
    on-primary: "#680014"
    primary-container: "#A62C37"
    on-primary-container: "#FFFFFF"
    secondary: "#BFC8CA"
    on-secondary: "#293234"
    secondary-container: "#424B4C"
    on-secondary-container: "#FFFFFF"
    tertiary: "#86D5C5"
    on-tertiary: "#003730"
    tertiary-container: "#006659"
    on-tertiary-container: "#FFFFFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121415"
    on-background: "#E2E2E3"
    surface: "#121415"
    surface-dim: "#121415"
    surface-bright: "#38393A"
    surface-container-lowest: "#0C0E0F"
    surface-container-low: "#1A1C1D"
    surface-container: "#1E2021"
    surface-container-high: "#282A2B"
    surface-container-highest: "#333536"
    on-surface: "#E2E2E3"
    surface-variant: "#2F3132"
    on-surface-variant: "#DADADB"
    outline: "#F9F9FA"
    outline-variant: "#F9F9FA"
    inverse-surface: "#E2E2E3"
    inverse-on-surface: "#111314"
    inverse-primary: "#A62C37"
```

## Typography

**Climate Crisis** delivers heavy, unmistakable brutalist display presence for the hero masthead; **Geist** handles bold structural headings and crisp body copy; **Geist Mono** drives all uppercase index tags, tabular counters, and terminal-style metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Climate Crisis"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Climate Crisis"
    fontSize: 30px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Geist"
    fontSize: 34px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Geist"
    fontSize: 26px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Geist"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Geist"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Geist"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Geist"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Geist Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

Desktop uses a full-bleed 12-column brutalist grid (`max-w-6xl`, 1152px) divided by thick `2px` black rules and 50/50 split panels so Management and Engineering carry equal visual weight. Mobile (`390px`) stacks cleanly with `16px` outer margins and full-width `2px` dividers.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  section-mobile: 32px
  page-margin: 24px
  page-margin-mobile: 16px
```

## Elevation & Depth

No soft blurs or ambient drop shadows. Depth is purely **graphic and physical**: thick `2px` solid `#111314` borders paired with hard, unblurred `4px 4px 0px #111314` offset shadows on primary cards and buttons.

## Shapes

Strict **0px razor-sharp brutalist corners** across cards, buttons, badges, and inputs (`rounded-none`). `full` (`9999px`) is reserved strictly for status indicator dots.

```yaml
rounded:
  sm: 0px
  DEFAULT: 0px
  md: 0px
  lg: 0px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel mechanical and physical: pressing a button or interactive card translates it `2px` down-right into its hard offset shadow (`120ms cubic-bezier(0.22, 1, 0.36, 1)`). No floaty fades or decorative loops.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-in
```

## Voice & Content Strategy

- **Tone**: Unfiltered, confident, and concrete—treating Product/Delivery Leadership and AI/Backend Engineering as equal halves of one builder identity.
- **Capitalisation**: Uppercase monospace for brutalist section kickers and track tags; punchy sentence case for headlines and bullets.
- **Action labels**: Direct imperatives (`ATTACH PPT DECK`, `SHIP BUILD`, `BLOCK PR`, `COPY EMAIL`).
- **Metrics**: Always tabular numerals (`244`, `8`, `6/6`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
