---
name: "Karnataka Soil Intelligence"
description: "An agricultural technology design system pairing deep forest green, crisp white surfaces, and earthy soil-brown accents for geospatial mapping and agronomic clarity."
---

## Overview

Karnataka Soil Intelligence serves farmers, agricultural students, and researchers across Karnataka's 31 districts. The interface balances scientific credibility with approachable clarity: generous white and pale-sage canvas surfaces keep dense geospatial maps, pH/NPK tables, and crop suitability cards effortless to scan on both desktop workstations and field mobile devices.

The visual style is **Corporate / Modern Agricultural Tech**: structured grid discipline, crisp tonal layering, restrained earthy accents, and zero decorative clutter.

## Colors

The palette is anchored in a deep agricultural forest green (`primary`) paired with warm earthy soil-brown (`secondary`) on clean white and soft-sage surfaces. Six dedicated soil-category tokens encode the thematic Karnataka Soil Map consistently across map polygons, legends, and distribution charts.

- **Primary:** Deep forest green (`#034525` light / `#98D4A8` dark) for primary actions, active navigation, and selected district highlights.
- **Secondary:** Earthy loam brown (`#815437` light / `#F5BA97` dark) for soil-related callouts, secondary badges, and agronomic highlights.
- **Soil Categories:** Six distinct, colorblind-conscious earth and botanical hues used exclusively for the 6 Karnataka soil classes and their legends.

```yaml
colors:
  soil-red: "#C85A32"
  soil-black: "#3B3836"
  soil-laterite: "#D47A42"
  soil-alluvial: "#8D9B5E"
  soil-forest: "#2D6A4F"
  soil-mixed: "#9C7A54"
  success: "#1B6B3A"
  warning: "#B45309"
  light:
    primary: "#034525"
    on-primary: "#FFFFFF"
    primary-container: "#235D3A"
    on-primary-container: "#97D4A8"
    secondary: "#815437"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEC29E"
    on-secondary-container: "#794E32"
    tertiary: "#632933"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#7F3F49"
    on-tertiary-container: "#FFB2BB"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F5FBF3"
    on-background: "#171D18"
    surface: "#F5FBF3"
    surface-dim: "#D6DCD4"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F0F5ED"
    surface-container: "#EAEFE7"
    surface-container-high: "#E4EAE2"
    surface-container-highest: "#DEE4DC"
    on-surface: "#171D18"
    surface-variant: "#DCE5DB"
    on-surface-variant: "#404941"
    outline: "#717971"
    outline-variant: "#C0C9BF"
    inverse-surface: "#2C322D"
    inverse-on-surface: "#EDF2EA"
    inverse-primary: "#98D4A8"
  dark:
    primary: "#98D4A8"
    on-primary: "#00391D"
    primary-container: "#235D3A"
    on-primary-container: "#97D4A8"
    secondary: "#F5BA97"
    on-secondary: "#4B270E"
    secondary-container: "#663D22"
    on-secondary-container: "#E2A987"
    tertiary: "#FFB2BB"
    on-tertiary: "#551E28"
    tertiary-container: "#7F3F49"
    on-tertiary-container: "#FFB2BB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0F1510"
    on-background: "#DEE4DC"
    surface: "#0F1510"
    surface-dim: "#0F1510"
    surface-bright: "#353B35"
    surface-container-lowest: "#0A0F0B"
    surface-container-low: "#171D18"
    surface-container: "#1B211C"
    surface-container-high: "#262B26"
    surface-container-highest: "#303631"
    on-surface: "#DEE4DC"
    surface-variant: "#404941"
    on-surface-variant: "#C0C9BF"
    outline: "#8A938A"
    outline-variant: "#404941"
    inverse-surface: "#DEE4DC"
    inverse-on-surface: "#2C322D"
    inverse-primary: "#306945"
```

## Typography

**Wix Madefor Display** brings crisp geometric authority to hero headings and district titles. **Instrument Sans** handles UI controls, crop recommendations, and agronomic descriptions with high legibility across English and Kannada-toggle contexts. **Red Hat Mono** formats soil pH, NPK values, coordinates, rainfall metrics, and suitability percentages in tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop shell uses a **Fixed-Max-Width Grid** (`1280px` max container width, 12-column CSS Grid with `24px` gutters and `24px` page margins) so the interactive Karnataka map and district detail panel sit side-by-side without horizontal cramping. On tablet and mobile, multi-column grids collapse cleanly to single-column stacks with `16px` gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **Tonal layers** (`surface` → `surface-container-low` → `surface-container-lowest` white cards) paired with crisp 1px `outline-variant` hairline borders. Heavy drop shadows are avoided except on floating map tooltips and modal overlays, where a subtle ambient shadow separates the overlay from the map canvas.

## Shapes

Clean, modern agricultural hardware geometry: `8px` default radius for buttons and form inputs, `12px` for cards and map panels, and `9999px` pills for soil category tags, season chips, and language toggles.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate and purposeful. Map polygon hover highlights, tab switches, and filter chips respond within `120ms`. District detail drawers and modal previews enter smoothly over `220ms` with deceleration easing. Nothing loops or animates purely for decoration.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, scientific, and farmer-friendly. Avoid marketing buzzwords; state soil pH, rainfall, and crop suitability directly.
- **Capitalisation:** Sentence case for body copy and labels; title case for navigation items, district names, and crop names.
- **Transparency:** Clearly label rule-based predictions as rule-based (never claim ML when rule-based), label suitability scores as agronomic estimates, and note approximate district-wide soil averages with their sources (ICAR, NBSS&LUP, Karnataka Dept. of Agriculture, IMD).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
