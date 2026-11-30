---
version: 1.0
name: Grasp
description: A calm, friendly speaking-practice app for nervous teenage English learners, built phone-first. Surfaces are flat white (or near-black in dark mode) with soft ink type in Figtree, and a single accent, Ember (#D4432B), that appears only where the student should act or celebrate. That means the record button, the one primary action on a screen, an active streak, and "your turn". Display type stays modest (20–28px at weight 600–700). The only loud type is the streak count and the live record timer. Everything a thumb touches is rounded (8px buttons, 14px cards, 20px sheets, pill chips and circular avatars), and depth comes from a single shadow tier plus a 50% scrim, not from layered elevation.

colors:
  # Light (default). Dark values are in `colors-dark` and map to the same names.
  accent: "#D4432B"
  accent-pressed: "#B8361F"
  accent-disabled: "#F6D3CC"
  on-accent: "#FFFFFF"
  ink: "#1F1F1F"
  body: "#3D3D3D"
  muted: "#6B6B6B"
  muted-soft: "#949494"
  hairline: "#E2E2E2"
  hairline-soft: "#EDEDED"
  border-strong: "#C4C4C4"
  canvas: "#FFFFFF"
  surface-soft: "#F6F6F5"
  surface-strong: "#EDEDEB"
  surface-raised: "#FFFFFF"
  on-ink: "#FFFFFF"
  error: "#D4432B"
  error-surface: "#FCEDEC"
  scrim: "#000000"
  desktop-backdrop: "#EDEDEB"

colors-dark:
  accent: "#D4432B"
  accent-pressed: "#E0563E"
  accent-disabled: "#4A2620"
  on-accent: "#FFFFFF"
  ink: "#F2F2F0"
  body: "#D6D6D4"
  muted: "#A3A3A0"
  muted-soft: "#76766F"
  hairline: "#2E2E2C"
  hairline-soft: "#242422"
  border-strong: "#4A4A47"
  canvas: "#121212"
  surface-soft: "#1C1C1B"
  surface-strong: "#262625"
  surface-raised: "#1F1F1E"
  on-ink: "#121212"
  error: "#D4432B"
  error-surface: "#3A1E1C"
  scrim: "#000000"
  desktop-backdrop: "#0A0A0A"

typography:
  streak-display:
    fontFamily: "'Figtree', -apple-system, system-ui, Roboto, 'Helvetica Neue', sans-serif"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -1px
    fontVariantNumeric: tabular-nums
  timer-display:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.5px
    fontVariantNumeric: tabular-nums
  display-xl:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.29
    letterSpacing: -0.28px
  display-lg:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.27
    letterSpacing: -0.44px
  display-sm:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.18px
  title-md:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0
  title-sm:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0
  body-md:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-sm:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: 0
  caption:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.29
    letterSpacing: 0
  caption-sm:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.23
    letterSpacing: 0
  micro-label:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: 0.6px
    textTransform: uppercase
  badge:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: 0
  tab-label:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.27
    letterSpacing: 0.1px
  button-md:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0
  button-sm:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.29
    letterSpacing: 0
  link:
    fontFamily: "'Figtree', sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.43
    letterSpacing: 0

rounded:
  none: 0px
  xs: 4px
  sm: 8px
  md: 14px
  lg: 20px
  xl: 32px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 64px

size:
  touch-min: 44px
  icon: 24px
  icon-sm: 22px
  icon-stroke: 1.75
  app-max-width: 430px
  top-bar: 52px
  tab-bar: 56px
  record-button: 88px
  record-button-sm: 64px
  avatar-sm: 32px
  avatar-md: 44px
  avatar-lg: 64px
  avatar-xl: 88px

shadow:
  float: "rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px 0, rgba(0,0,0,0.1) 0 4px 8px 0"

motion:
  duration-fast: 120ms
  duration-base: 200ms
  duration-sheet: 280ms
  ease-out: "cubic-bezier(0.2, 0, 0, 1)"
  ease-in: "cubic-bezier(0.3, 0, 1, 1)"

components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: 14px 24px
    height: 48px
  button-primary-pressed:
    backgroundColor: "{colors.accent-pressed}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.sm}"
  button-primary-disabled:
    backgroundColor: "{colors.accent-disabled}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.sm}"
  button-secondary:
    backgroundColor: "{colors.surface-strong}"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: 14px 24px
    height: 48px
  button-outline:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: 13px 23px
    height: 48px
  button-tertiary-text:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.button-sm}"
    minHeight: "{size.touch-min}"
  button-destructive-text:
    backgroundColor: transparent
    textColor: "{colors.error}"
    typography: "{typography.button-sm}"
    minHeight: "{size.touch-min}"
  icon-button-circle:
    backgroundColor: "{colors.surface-strong}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: 44px
  icon-button-ghost:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: 44px
  top-bar:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.title-md}"
    height: "{size.top-bar}"
    paddingTop: "env(safe-area-inset-top)"
  large-title:
    textColor: "{colors.ink}"
    typography: "{typography.display-xl}"
    padding: 8px 16px 12px
  tab-bar:
    backgroundColor: "{colors.canvas}"
    borderTop: "1px solid {colors.hairline}"
    height: "{size.tab-bar}"
    paddingBottom: "env(safe-area-inset-bottom)"
  tab-item-active:
    textColor: "{colors.ink}"
    typography: "{typography.tab-label}"
  tab-item-inactive:
    textColor: "{colors.muted}"
    typography: "{typography.tab-label}"
  tab-badge-your-turn:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.badge}"
    rounded: "{rounded.full}"
    minWidth: 18px
    height: 18px
    padding: 0 5px
  segmented-tabs:
    backgroundColor: transparent
    borderBottom: "1px solid {colors.hairline}"
    typography: "{typography.title-sm}"
    height: 44px
  segmented-tab-active:
    textColor: "{colors.ink}"
    indicator: "2px {colors.ink} underline"
  segmented-tab-inactive:
    textColor: "{colors.muted}"
  bottom-sheet:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg} {rounded.lg} 0 0"
    padding: 8px 16px calc(24px + env(safe-area-inset-bottom))
    shadow: "{shadow.float}"
  sheet-handle:
    backgroundColor: "{colors.border-strong}"
    rounded: "{rounded.full}"
    width: 36px
    height: 4px
  scrim:
    backgroundColor: "{colors.scrim}"
    opacity: 0.5
  record-button:
    backgroundColor: "{colors.accent}"
    iconColor: "{colors.on-accent}"
    ring: "4px {colors.canvas} gap + 2px {colors.ink} outer ring"
    rounded: "{rounded.full}"
    size: "{size.record-button}"
  record-button-recording:
    backgroundColor: "{colors.accent}"
    innerShape: "square stop glyph, {rounded.xs}"
    rounded: "{rounded.full}"
  record-button-disabled:
    backgroundColor: "{colors.accent-disabled}"
    rounded: "{rounded.full}"
  record-view:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    layout: "full-screen, no tab bar"
  record-timer:
    textColor: "{colors.ink}"
    typography: "{typography.timer-display}"
  level-meter:
    barColor: "{colors.ink}"
    trackColor: "{colors.surface-strong}"
    barWidth: 3px
    barGap: 3px
    rounded: "{rounded.full}"
    height: 48px
  audio-bubble-partner:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md} {rounded.md} {rounded.md} {rounded.xs}"
    padding: 10px 12px
    maxWidth: 78%
  audio-bubble-mine:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.md} {rounded.md} {rounded.xs} {rounded.md}"
    padding: 10px 12px
    maxWidth: 78%
  audio-player-inline:
    playButtonSize: 36px
    waveformHeight: 24px
    typography: "{typography.caption-sm}"
  avatar:
    backgroundColor: "{colors.surface-strong}"
    textColor: "{colors.ink}"
    typography: "{typography.title-md}"
    rounded: "{rounded.full}"
    image: "cover, centered, 1:1 crop"
    fallback: "initials"
  avatar-edit-button:
    backgroundColor: "{colors.ink}"
    iconColor: "{colors.on-ink}"
    border: "2px solid {colors.canvas}"
    rounded: "{rounded.full}"
    size: 32px
  avatar-spoke-today-ring:
    ring: "2px {colors.accent}, 2px {colors.canvas} gap"
    rounded: "{rounded.full}"
  friends-row:
    gap: "{spacing.base}"
    padding: 0 16px
    labelTypography: "{typography.caption-sm}"
  topic-chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.hairline}"
    typography: "{typography.button-sm}"
    rounded: "{rounded.full}"
    padding: 0 16px
    height: 40px
  topic-chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    border: "1px solid {colors.ink}"
    rounded: "{rounded.full}"
  scene-card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.hairline}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 16px
  prompt-card:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.display-sm}"
    rounded: "{rounded.md}"
    padding: 20px
  streak-pill:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    activeNumberColor: "{colors.accent}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 6px 12px
  level-badge:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    border: "1px solid {colors.border-strong}"
    typography: "{typography.badge}"
    rounded: "{rounded.full}"
    padding: 3px 8px
  your-turn-tag:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.badge}"
    rounded: "{rounded.full}"
    padding: 3px 8px
  list-row:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    divider: "1px solid {colors.hairline-soft}"
    minHeight: 64px
    padding: 12px 16px
  feed-card:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    divider: "1px solid {colors.hairline-soft}"
    padding: 16px
  visibility-chip:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.hairline}"
    typography: "{typography.button-sm}"
    rounded: "{rounded.full}"
    padding: 0 16px
    height: 40px
  visibility-chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    border: "1px solid {colors.ink}"
    rounded: "{rounded.full}"
  safety-note:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 16px
  stat-group:
    numberTypography: "{typography.display-sm}"
    labelTypography: "{typography.caption-sm}"
    labelColor: "{colors.muted}"
  recording-grid-tile:
    backgroundColor: "{colors.surface-soft}"
    rounded: "{rounded.sm}"
    aspectRatio: "1 / 1"
    gap: 4px
  text-input:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.border-strong}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 14px 12px
    height: 56px
  text-input-focus:
    border: "2px solid {colors.ink}"
  text-input-error:
    border: "2px solid {colors.error}"
    helperColor: "{colors.error}"
  status-banner:
    backgroundColor: "{colors.surface-strong}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 12px
  error-banner:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 12px
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 12px 16px
    shadow: "{shadow.float}"
  empty-state:
    iconColor: "{colors.muted}"
    titleTypography: "{typography.title-md}"
    bodyTypography: "{typography.body-sm}"
    bodyColor: "{colors.muted}"
    padding: 48px 24px
  skeleton:
    backgroundColor: "{colors.surface-strong}"
    rounded: "{rounded.sm}"
---

## Overview

Grasp is a speaking-practice app for high school exchange students who know a fair amount of English but are nervous about saying it out loud. The design should get out of their way and feel quiet and safe, closer to a messaging app than a classroom tool. The base is a **flat white canvas** (`{colors.canvas}`, #FFFFFF) with soft near-black ink (`{colors.ink}`, #1F1F1F). Dark mode has a matching **near-black canvas** (#121212) with off-white ink. One color, **Ember** (`{colors.accent}`, #D4432B), carries the moments when the student should act or feel good: the record button, the one primary action per screen, an active streak, and "your turn". It also marks errors, always together with an icon and words.

All type is set in **Figtree**, a free geometric sans on Google Fonts that is friendly without looking childish. Weights stay modest, as in the reference system. The Home large title is 28px / 700 and section heads are 20–22px / 600. The only two loud moments are numbers: the **streak count** (`{typography.streak-display}`, 64px) on Home and Profile, and the **live timer** (`{typography.timer-display}`, 48px) on the record screen. Those are the two numbers a student cares about.

Shapes are **soft**. Buttons use 8px corners (`{rounded.sm}`), cards 14px (`{rounded.md}`), and bottom sheets 20px top corners (`{rounded.lg}`). Chips, badges, avatars and the record button are fully round (`{rounded.full}`). Nothing a finger touches has a hard corner.

**Key Characteristics:**
- **One accent, used sparingly.** Ember appears only on the record button, the primary action (at most one per screen), the active streak number, the "your turn" tag, the roleplay tab badge, a friend's "spoke today" ring, and error messages (always with an `AlertCircle` icon and words). Most screens are about 95% neutral.
- **Selection uses ink, not accent.** Selected chips, the active tab, segmented-tab underlines and your own audio bubbles all use `{colors.ink}`. This keeps Ember meaningful.
- **App patterns, not website patterns.** There is a bottom tab bar (Home, Roleplay, Groups, Profile), bottom sheets instead of modals, a full-screen record view, safe-area padding, and 44px minimum touch targets. There is no header nav, footer or hover-only UI.
- **Flat surfaces.** No gradients, glass, blur or emoji. Depth comes from surface tone (`{colors.surface-soft}` / `{colors.surface-strong}`), 1px hairlines, and one shadow tier reserved for things that float above the page.
- **Voice is the content.** Where the reference system relied on photography, Grasp relies on audio: big round record button, chat-style audio bubbles, and a simple bar level meter.
- **4px spacing base**, with 16px page gutters and 24px between sections. Content is dense enough to scan on one thumb-scroll, with room to breathe around the prompt and the record button.

## Colors

### Accent
- **Ember** (`{colors.accent}`, #D4432B): the single brand color. It is the record button fill, the primary button fill, the "your turn" tag and the roleplay tab badge. White text on Ember is 4.5:1.
- **Ember Pressed** (`{colors.accent-pressed}`, #B8361F light / #E0563E dark): the pointer-down state. No transform or shadow change on buttons. The record button is the one exception and gets a scale press (see Motion).
- **Ember Disabled** (`{colors.accent-disabled}`, #F6D3CC light / #4A2620 dark): disabled primary buttons, and the record button while mic permission is pending.
**Ember as text.** The same #D4432B is used when Ember is text on the canvas (the active streak number, error messages). It's 4.5:1 on white but only 4.1:1 on the dark canvas (#121212), so in dark mode Ember text must be large: 24px+, or 19px+ at weight 600+. For anything smaller, use an Ember fill with white text (like `{component.your-turn-tag}`) or put the meaning in ink text next to an Ember icon.

**Where Ember is never used:** links, icons in the tab bar, selected chips, progress bars, decorative fills or headings.

### Surface
- **Canvas** (`{colors.canvas}`): the default page floor on every screen, and the tab bar and top bar background.
- **Surface Soft** (`{colors.surface-soft}`): the lightest fill. Used for the prompt card, topic chips at rest, partner audio bubbles, the streak pill and recording grid tiles.
- **Surface Strong** (`{colors.surface-strong}`): a heavier fill for the secondary button, circular icon buttons, avatar initials background, skeleton blocks and the level-meter track.
- **Surface Raised** (`{colors.surface-raised}`): bottom sheets and toasts. It is white in light mode and a slightly lifted gray in dark mode, because shadows don't read on dark.
- **Desktop Backdrop** (`{colors.desktop-backdrop}`): the area outside the 430px app column on wide screens only.

### Hairlines & Borders
- **Hairline** (`{colors.hairline}`): the default 1px stroke. Tab bar top border, scene card border, chip border, segmented-tab baseline.
- **Hairline Soft** (`{colors.hairline-soft}`): dividers between list rows (history, inbox, friend requests).
- **Border Strong** (`{colors.border-strong}`): text input outlines at rest, level badge outline, sheet handle.

### Text
- **Ink** (`{colors.ink}`): headlines, body, active tab, selected chip fill, your own audio bubbles. Never pure black or pure white.
- **Body** (`{colors.body}`): longer running text such as scene role briefs and permission explanations.
- **Muted** (`{colors.muted}`): metadata (dates, durations, "@username"), inactive tabs, stat labels, empty-state body text.
- **Muted Soft** (`{colors.muted-soft}`): disabled text and placeholder text.
- **On Accent** (`{colors.on-accent}`): white on Ember.
- **On Ink** (`{colors.on-ink}`): text and icons on ink-filled surfaces (selected chip, your bubbles, toast).

### Semantic
- **Error** (`{colors.error}`, the same #D4432B as Ember in both themes): form validation, failed uploads, mic denied. Because errors share the accent color, an error is **always shown as an `AlertCircle` icon plus words** ("Upload failed. Tap to retry."). Color alone never signals an error, and an error never looks like a button. Keep the token name separate so errors could get their own color later without touching components. In dark mode, small error text follows the Ember-as-text rule: icon in Ember, words in ink.
- **Error Surface** (`{colors.error-surface}`): the background of `{component.error-banner}`.
- There is no success green. Success is shown with words and a `Check` icon in ink, or a toast.

### Scrim
- **Scrim** (`{colors.scrim}` at 50% opacity): the backdrop behind every bottom sheet. Stored as the base hex, with opacity applied at render.

### Implementation
Each token becomes a CSS variable (`--color-accent`, `--color-ink`, …) defined on `:root` with light values. The `colors-dark` values override them under `@media (prefers-color-scheme: dark)`. Tailwind's `theme.colors` maps names to `var(--color-*)`, so components never branch on theme. Set `<meta name="theme-color">` for both schemes (#FFFFFF / #121212).

## Typography

### Font Family
**Figtree** (Google Fonts, SIL Open Font License) for everything, loaded through `next/font/google` with weights 400, 500, 600 and 700. Fallbacks are `-apple-system, system-ui, Roboto, "Helvetica Neue", sans-serif`. There is no separate display family. Numbers that change while you look at them (timer, durations, streak) use `font-variant-numeric: tabular-nums` so they don't jitter.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `{typography.streak-display}` | 64px | 700 | 1.1 | -1px | Streak count on Home and Profile |
| `{typography.timer-display}` | 48px | 600 | 1.1 | -0.5px | Live record timer ("0:42") |
| `{typography.display-xl}` | 28px | 700 | 1.29 | -0.28px | Large screen titles ("Roleplay", "Friends") |
| `{typography.display-lg}` | 22px | 600 | 1.27 | -0.44px | Scene title on the turn screen, recap title, empty-state headline on full screens |
| `{typography.display-sm}` | 20px | 600 | 1.2 | -0.18px | Today's prompt text, section heads, stat numbers |
| `{typography.title-md}` | 16px | 600 | 1.25 | 0 | Scene card title, list row title, display name, top-bar title |
| `{typography.title-sm}` | 16px | 500 | 1.25 | 0 | Segmented tab labels, sheet option rows |
| `{typography.body-md}` | 16px | 400 | 1.5 | 0 | Running text, role briefs, inputs |
| `{typography.body-sm}` | 14px | 400 | 1.43 | 0 | Card meta, banner text, helper text |
| `{typography.caption}` | 14px | 500 | 1.29 | 0 | Streak pill, input labels |
| `{typography.caption-sm}` | 13px | 400 | 1.23 | 0 | Dates, durations, friend names under avatars |
| `{typography.micro-label}` | 12px | 700 | 1.33 | 0.6px, uppercase | Small section labels ("TODAY'S PROMPT", "YOUR ROLE") |
| `{typography.badge}` | 11px | 600 | 1.18 | 0 | Level badge, your-turn tag, tab badge count |
| `{typography.tab-label}` | 11px | 600 | 1.27 | 0.1px | Bottom tab bar labels |
| `{typography.button-md}` | 16px | 600 | 1.25 | 0 | Primary and secondary button labels |
| `{typography.button-sm}` | 14px | 600 | 1.29 | 0 | Chips, text buttons |
| `{typography.link}` | 14px | 500 | 1.43 | 0 | Inline links (ink, underlined) |

### Principles
Display weights stay modest. The 28px large title is the biggest word on most screens, and the prompt card at 20px / 600 is the real headline on Home. Two numbers get the loud treatment: the streak, because it rewards showing up, and the timer, because a nervous speaker needs to see time at a glance without hunting for it.

Readers are English learners, so:
- Body text never goes below 14px, and nothing a student must read to act goes below 13px.
- Line length for paragraphs stays at or below about 40 characters per line on a 390px screen (the natural width with 16px gutters).
- Sentence case everywhere. Uppercase is reserved for `{typography.micro-label}`.
- Inputs are always 16px so iOS Safari does not zoom in on focus.

## Layout

### Spacing System
- **Base unit:** 4px, with a 2px micro-step.
- **Tokens:** `{spacing.xxs}` 2px · `{spacing.xs}` 4px · `{spacing.sm}` 8px · `{spacing.md}` 12px · `{spacing.base}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 64px.
- **Page gutter:** `{spacing.base}` (16px) left and right on every screen.
- **Between sections:** `{spacing.lg}` (24px). Use `{spacing.xl}` (32px) above the record button on Home so it stands alone.
- **Card internal padding:** 16px for scene cards, 20px for the prompt card, 12px for audio bubbles and banners.
- **Gaps:** 8px between chips, 12px between stacked cards, 16px between avatars in the friends row, 4px in the recording grid.
- **Section padding (`{spacing.section}`, 64px):** only the record view and full-screen empty states use it, as vertical breathing room above and below the main content.

### App Frame
- **Phone (the design target):** 390px wide. The layout must also work at 320px (small Android, iPhone SE zoomed) up to 430px.
- **Safe areas:** set `viewport-fit=cover`. The top bar pads by `env(safe-area-inset-top)`, and the tab bar and sheets pad by `env(safe-area-inset-bottom)`.
- **Scroll model:** the page scrolls between a fixed top bar and a fixed tab bar. Content gets bottom padding equal to tab bar height plus the safe area, so nothing hides behind it.
- **Horizontal scrollers** (friends row, topic chips) bleed to the screen edge. They start with a 16px inset and hide the scrollbar.
- **Recording grid (Profile):** 3 columns, 4px gaps, square tiles.

### Screen Anatomy
- **Tab screens** (Home, Roleplay, Groups, Profile): `{component.top-bar}` (actions only, title fades in on scroll), then `{component.large-title}`, then content, then `{component.tab-bar}`.
- **Pushed screens** (history, scene picker, turn, recap, Friends, a group, someone's profile, blocked people): `{component.top-bar}` with a back `ChevronLeft` on the left, a centered title, and at most one action on the right. The tab bar stays visible, except on the turn screen when the composer is open.
- **Full-screen views** (Record, mic permission, onboarding): no tab bar, an `X` close button top-left, content vertically centered, and the primary action anchored at the bottom above the safe area.

### Whitespace Philosophy
Generous around the moments that matter (the prompt, the record button, the streak) and compact in lists (history, inbox, friend requests), where students scan. A screen should never feel like a form. If it starts to, split it across steps or move options into a bottom sheet.

## Elevation

Like the reference, Grasp has **one shadow tier** plus the flat baseline.

- **Flat (no shadow):** pages, cards, chips, bubbles, the tab bar and the top bar. Around 95% of the surface area. Cards separate from the canvas with a 1px hairline or a surface-soft fill, never a shadow.
- **Float** (`{shadow.float}`): only bottom sheets and toasts, which are the things that physically sit above the page.
- **Dark mode:** shadows are invisible on #121212, so floating elements use `{colors.surface-raised}` plus a 1px `{colors.hairline}` top edge instead.
- **Scrim:** `{colors.scrim}` at 50% behind every bottom sheet. Tapping it closes the sheet unless the sheet holds an unsaved recording, in which case show a confirmation instead.

No progressive elevation, no layered shadows, no blur.

### Motion
Motion is short and always explains something.
- **Record button:** scales to 0.94 on press (`{motion.duration-fast}`). While recording, the circle morphs to a rounded stop square (`{motion.duration-base}`).
- **Level meter:** bars follow live input level, updated about every 50ms with no easing.
- **Bottom sheet:** slides up from the bottom while the scrim fades in (`{motion.duration-sheet}`, `{motion.ease-out}`), and slides down on close with `{motion.ease-in}`. Dragging down past 30% of the sheet's height dismisses it.
- **New turn arrives (Realtime):** the new bubble fades in and rises 8px (`{motion.duration-base}`).
- **Tab switches and screen pushes:** no animated transitions.
- **`prefers-reduced-motion: reduce`:** turn off scale, slide and rise. Sheets and bubbles appear with a 120ms opacity fade only. The level meter still updates, since it carries information.

## Components

All icons are `lucide-react` at 24px (22px inside chips and dense rows) with `strokeWidth={1.75}`, in `currentColor`.

### Buttons

**`button-primary`**: Ember fill, white label, 8px radius, 48px tall, full-width inside the 16px gutters on phones. **At most one per screen.** Examples: "Save recording", "Send turn", "Send invite", "Continue".

**`button-primary-pressed`** / **`button-primary-disabled`**: pressed swaps to `{colors.accent-pressed}`. Disabled uses `{colors.accent-disabled}` and also sets `aria-disabled`. Disabled buttons sit next to a line of muted text explaining why ("Record at least 2 seconds").

**`button-secondary`**: surface-strong fill, ink label, same size as primary. For the second action in a pair ("Re-record" next to "Save").

**`button-outline`**: canvas fill, 1px ink outline. For inverse actions on full-screen views ("Not now" on the mic explainer).

**`button-tertiary-text`**: ink text, no fill, 44px minimum hit area. For "See all", "Skip", "Cancel".

**`button-destructive-text`**: error-colored text for "End scene", "Decline" and "Remove friend". These always open a confirming bottom sheet first.

**`icon-button-circle`**: 44px circle, surface-strong fill, 24px icon. For playback controls outside bubbles and top-bar actions that need weight.

**`icon-button-ghost`**: 44px circle, no fill. For back and close.

### Navigation

**`top-bar`**: 52px plus safe-area top, canvas background, no border at rest. It gets a 1px hairline bottom border once content scrolls under it. It holds back or close on the left, a title in `{typography.title-md}` in the center, and one icon action on the right. This is an app bar, not a website header: no logo, no links.

**`large-title`**: the tab screen's title in `{typography.display-xl}`, left-aligned under the top bar. On Home, the title row shows the date ("Thursday, Nov 27") in micro-label above a greeting ("Hi, Ana").

**`tab-bar`**: fixed to the bottom of the app column. Canvas background, 1px top hairline, 56px tall plus safe-area bottom. Four equal items: **Home** (`House`), **Roleplay** (`Theater`), **Groups** (`Users`), **Profile** (`CircleUser`). Each item is a 24px icon above an 11px label. The whole cell is the touch target.
- **`tab-item-active`**: ink icon and label, icon at stroke 2.25 for weight. No pill, no color fill.
- **`tab-item-inactive`**: muted icon and label.
- **`tab-badge-your-turn`**: an Ember pill showing the count of roleplays where it's your turn, anchored to the Roleplay icon's top-right corner with a 2px canvas ring around it. Hidden at 0.

**`segmented-tabs`**: equal-width text tabs on a 1px hairline baseline. Used for the roleplay inbox ("Your turn" / "Waiting" / "Finished") and Friends ("Friends" / "Requests"). The active tab is ink with a 2px ink underline spanning the tab, and inactive tabs are muted. Counts sit after the label in muted ("Requests 2").

### Sheets & Overlays

**`bottom-sheet`**: the only overlay pattern (no centered modals). Surface-raised background, 20px top corners, float shadow, a `{component.sheet-handle}` (36×4px pill, centered, 8px from top) and a 50% scrim behind it. Height fits its content up to 90% of the viewport, then the sheet body scrolls. Used for: confirming End scene, picking a friend to invite, accepting or declining an invite, friend request actions, choosing a level, reroll confirmation, recording options, who can hear a recording, post options (report, block) and their confirmations.

**`toast`**: an ink pill-ish bar (8px radius) that sits 12px above the tab bar for 3 seconds, holding one short sentence and an optional text action ("Saved. Uploading when you're online."). Announced through `aria-live="polite"`.

**`status-banner`**: an inline surface-strong strip at the top of content for persistent states, such as offline ("You're offline. Recordings are saved on this phone and will upload later.") or the pending upload count. Uses a `CloudOff` or `UploadCloud` icon in ink.

**`error-banner`**: error-surface fill, error text, an `AlertCircle` icon, and a "Try again" text button.

### Recording

**`record-button`**: the most important control in the app. An 88px Ember circle with a white `Mic` icon, with a 4px canvas gap and a 2px ink outer ring (so the button reads as a physical button on both themes). On Home it sits centered below the prompt card with a micro-label beneath it ("Tap to answer"). Tapping it opens `{component.record-view}`.
- **`record-button-recording`**: the icon morphs to a 28px white rounded square (stop). The button stays Ember.
- **`record-button-disabled`**: Ember-disabled fill while waiting for mic permission or after the 90s/45s limit.
- **`record-button-sm`** (64px): used inside the roleplay turn composer.

**`record-view`**: full-screen with no tab bar. From top to bottom:
1. Close `X` on the left. The prompt in `{typography.display-sm}`, centered and max 3 lines.
2. `{component.record-timer}` in timer-display, showing elapsed over limit in muted ("0:42 / 1:30"). In the final 10 seconds the limit text turns ink, and nothing flashes.
3. `{component.level-meter}`.
4. `{component.record-button}`.

After stopping, the same screen shows an inline player plus `button-secondary` "Re-record" and `button-primary` "Save".

**`level-meter`**: a centered row of about 32 vertical bars (3px wide, 3px gaps, fully rounded) on the `{colors.surface-strong}` track height. Bars are ink and grow with live input level, so it doubles as a "the mic hears you" signal. When idle it shows flat 4px dots.

**`audio-player-inline`**: a 36px play/pause circle, a static waveform or progress track (ink-filled portion over surface-strong), and the duration in caption-sm tabular nums. Used in history rows, after-recording review, recap and bubbles. Only one clip plays at a time across the app.

### Roleplay

**`audio-bubble-partner`**: left-aligned, surface-soft fill, ink content, 14px corners with a 4px bottom-left corner as the tail. It holds the partner's 32px avatar outside to the left (only on their first bubble in a run), the inline player and the duration. Max width 78%.

**`audio-bubble-mine`**: right-aligned, **ink fill** with on-ink content, 14px corners with a 4px bottom-right tail. Using ink rather than Ember keeps the accent free for "your turn". It shows the turn number ("Turn 3 of 8") in caption-sm above the player. A bubble still uploading shows a small `Clock` icon and "Sending…", and a failed upload shows `AlertCircle` with "Tap to retry", in error color, under the bubble.

**Turn screen layout:** a collapsible scene brief card at the top (scene title, "YOUR ROLE" micro-label, role name and brief, goal), then the bubble list, then the bottom composer. When it's your turn, the composer shows a "Your turn" tag and `record-button-sm`. When it isn't, it shows muted text with the partner's avatar ("Waiting for Diego to answer"), and no record control is shown.

**`your-turn-tag`**: an Ember pill with "Your turn" in badge type. Shown on inbox rows and in the turn composer. This is the only Ember element in a list.

**`scene-card`**: canvas background, 1px hairline border, 14px radius, 16px padding. Contents: title (`title-md`), then a one-line summary of who you are and who your partner is ("You're a customer · Friend is a waiter") in body-sm muted, then the goal in body-sm, then a footer row with `{component.level-badge}` and the turn count ("4 turns each") in caption-sm muted. The whole card is the touch target. Pressed state: surface-soft fill. Cards stack 1-up with 12px gaps.

**`topic-chip`**: 40px-tall pills (the hit area pads to 44px) in a horizontally scrolling row: Food (`Utensils`), School (`School`), Shopping (`ShoppingBag`), Travel (`Plane`), Making friends (`Handshake`), Health (`HeartPulse`), Free time (`Gamepad2`), Emergencies (`Siren`). Each chip has a 22px icon and a label.
- **At rest:** surface-soft fill, hairline border, ink text.
- **`topic-chip-selected`:** ink fill, on-ink text and icon. Selection is ink, never Ember.

**`level-badge`**: an outlined pill with "A2", "B1" or "B2" in badge type. Used on scene cards and profile.

**Recap screen:** the scene title, both avatars with role names, then every turn in order as bubbles with a "Play all" `button-secondary` at the top. There is no primary Ember button unless a next step exists ("Try another scene").

### People

**`avatar`**: a circle showing the user's profile photo (cropped to a centered square, `object-fit: cover`). With no photo, or while the photo loads or fails to load, it shows initials (1–2 letters, uppercase) in ink on surface-strong. The image fades in over 120ms when it loads, and appears instantly with reduced motion. Sizes: 32 (bubbles, rows), 44 (lists), 64 (friends row), 88 (profile).

**`avatar-edit-button`**: on your own Profile only. A 32px ink circle with a `Camera` icon in on-ink, a 2px canvas ring, anchored to the bottom-right of the 88px avatar, with a 44px hit area. It opens a bottom sheet with "Choose photo", "Take photo" and "Remove photo" (as a destructive text button). After picking a photo, a full-screen crop view shows a circular mask over the image with the primary button "Use photo" and the tertiary button "Cancel". The photo is resized on the device to 512×512 before upload.

**Photo privacy rules (design side):**
- The upload sheet says in one line who can see the photo: "Only your friends can see your photo."
- People who aren't your friends (exact-username search results, incoming requests) see initials only, never the photo.
- Photos are shown through short-lived signed URLs, like audio.

**`avatar-spoke-today-ring`**: when a friend saved a recording or sent a turn today, the avatar gets a 2px canvas gap and then a 2px **Ember** ring (total +8px diameter). Friends who haven't spoken today have no ring. It uses Ember because it celebrates a friend showing up (an ink ring disappeared as near-white on the dark canvas). Ember as a 2px graphic is 4.5:1 on light and 4.1:1 on dark, above the 3:1 needed for non-text UI. Color is never the only signal: expose it in the accessible label ("Diego, spoke today") and as "Spoke today" text in the Friends list.

**`friends-row`**: a horizontal scroller on Home. Each item is a 64px `avatar` (with a ring if applicable) above a first name in caption-sm, truncated to 72px. The first item is always an "Add" circle: a surface-soft fill, a 1px dashed border-strong outline and a `UserPlus` icon, linking to Friends (add). Tapping a friend opens their profile.

**Home layout:** large title, then the friends row under a `micro-label` "FRIENDS" header whose right side is a text button with a `ChevronRight`: "See all", or "N requests" when requests are waiting (both open Friends). Then the prompt card, which holds the record button inside it (centered, with "Tap to answer · up to 1:30" beneath; the button's 4px gap uses surface-soft so it matches the card). Once today's answer is saved, the card becomes the **done card**: an ink check circle with "Done for today" (`title-md`) and one line of muted encouragement, the streak in `streak-display` Ember with a flame on the right, this week's `WeekDots` (as on Profile), then a hairline divider, the prompt in caption-sm muted, the player, and a footer with who can hear it (opens the sharing sheet) and a "Record again" text button with a `Mic` icon. The done card enters with the 200ms bubble-in. Then 48px of space, a "From your friends" `title-md` heading with one muted body-sm line, and the friends feed of `feed-card`s, which loads the next page by itself as you near the bottom (infinite scroll), with a one-card skeleton while it loads, an error banner with "Try again" if a page fails, and "You're all caught up." in caption-sm muted at the end.

**Someone's profile:** the same header as your own Profile (88px avatar, display name, @username, level badge, streak in `stat-group`), with one action button under it: "Add friend" (`button-primary`), "Requested" (`button-secondary`, disabled), "Accept request" (`button-primary`) or "Friends" (`button-secondary`, opens a sheet with Remove friend). An `Ellipsis` button in the top bar opens a sheet with "Block". Below, their shared posts as `feed-card`s. Never shows private recordings.

**`list-row`**: the base row for history, the roleplay inbox, friends and requests. Avatar or icon on the left, title (`title-md`) over meta (`caption-sm` muted), a trailing element on the right (duration, your-turn tag, chevron or action buttons), at least 64px tall, with hairline-soft dividers inset 16px. Friend request rows end with two compact buttons, "Accept" (`button-secondary`, 36px tall with the hit area padded to 44px) and "Decline" (`button-tertiary-text`).

### Groups & Feed

**`feed-card`**: a flat block in a list with hairline-soft dividers (no border, no shadow), 16px padding. A header row: 32px `avatar`, display name (`title-sm`) and `level-badge`, then the date in caption-sm muted, and an `Ellipsis` options button (44px hit area) on the right. The header (avatar + name) links to the profile. Then the prompt in `title-sm` (max 2 lines), then `audio-player-inline`. Your own posts say "You" after the name and show where they're shared in caption-sm muted ("Friends · Spanish").

**`group-row`**: a `list-row` with a 44px surface-soft circle holding a `Languages` icon, the group name (`title-md`) over "N members" (caption-sm muted), and a compact "Join" `button-secondary`, or "Joined" in muted with a `Check` icon. The row opens the group. A group screen shows the welcome line as a `prompt-card`-style surface-soft card, then Join / Leave, then the group feed.

**`visibility-chip`**: like `topic-chip` but multi-select (`aria-pressed`), wrapping instead of scrolling, under a micro-label "WHO CAN HEAR THIS": "Only me" (`Lock`), "Friends" (`Users`, the owner's accepted friends only), and one chip per joined group (`Languages`). Selected chips are ink. "Only me" clears the others; picking another clears "Only me".

**`safety-note`**: a surface-soft card with a `ShieldCheck` icon, shown in a bottom sheet the first time you share: "Your friends can hear posts you share with Friends, and members can hear posts you share with a group. Don't say your full name, school, address or phone number." with a `button-primary` "Got it".

**Report / block sheets:** Report lists fixed reasons as sheet option rows (Inappropriate, Bullying or mean, Shares personal info, Spam, Something else), then a confirm step. Block confirms with a `button-destructive` and one sentence on what it does. No free text anywhere.

### Home & Profile

**`prompt-card`**: a surface-soft card with 14px radius and 20px padding. It shows a "TODAY'S PROMPT" micro-label in muted, the prompt text in `display-sm`, and a footer row with the level badge, topic and a "New prompt" text button with a `RefreshCw` icon and "2 left" in muted. When rerolls run out, the reroll button is hidden and replaced by muted text ("No more new prompts today"). After today's recording is saved, the card gains a `Check` row ("Done for today · 0:54") with an inline player.

**`streak-pill`**: a compact pill used in the Home title row and on Profile, showing a `Flame` icon and the day count. When the streak is active today, the flame uses Ember. The number is Ember in light mode, and in dark mode it stays ink (it's too small for Ember text). When the streak is at risk (nothing yet today) or 0, the pill is all ink and muted with "Speak today to keep it" beneath it where space allows. On Profile and Home, the large version uses `{typography.streak-display}` in Ember (64px passes contrast on both themes) with "day streak" in caption below.

**`stat-group`**: Profile stats in a 3-column row with a number in `display-sm` over a muted caption-sm label: Streak, Recordings, Friends.

**`recording-grid-tile`**: a square surface-soft tile with the date (caption-sm) in the top-left, the duration bottom-left, and a static waveform thumbnail centered in muted (16 bars, 3px wide, 2px gaps, fully rounded, 40px tall, 3px minimum) with a small filled `Play` glyph bottom-right. Clips saved before waveforms existed get their waveform measured on the owner's phone the first time the grid shows them (then saved). While measuring, or if the file can't be decoded, the tile shows a fixed neutral placeholder waveform in the same style, so every tile has the same layout. Tapping it opens a bottom sheet with the prompt and player.

### Forms

**`text-input`**: canvas fill, 1px border-strong outline, 8px radius, 56px tall, 16px text. The label sits above in `caption` muted, never as a floating placeholder. **Focus** (`text-input-focus`) uses a 2px ink border, with no glow and no colored ring. **Error** (`text-input-error`) uses a 2px error border and helper text beneath with an `AlertCircle` icon. The username field shows live availability beneath ("@ana_k is available" with a `Check` icon in ink, or "Taken. Try another." in error).

**Level picker (onboarding):** three full-width selectable rows (A2 / B1 / B2), each with a plain-language description ("I can talk about familiar topics…"). The selected row gets a 2px ink border and a `CircleCheck` icon. Not Ember.

### States

**`empty-state`**: a centered column with a 48px muted icon, a title in `title-md` ink, one or two lines of muted `body-sm`, and **one action that says what to do next** ("Add a friend by username", "Pick a scene to start"). Examples:
- History: `Mic` icon, "No recordings yet", "Answer today's prompt to make your first one."
- Inbox, Your turn tab: `Theater` icon, "Nothing to answer right now", plus "Start a roleplay".
- Friends: `Users` icon, "Practice is better with friends", plus "Add by username".
- Friends feed: `Users` icon, "Your friends haven't shared yet", plus "Add a friend".
- Group, not joined: `Languages` icon, "Join to hear this group", plus "Join".
- Someone's profile, no posts: `Mic` icon, "No shared recordings yet".
- Blocked people: `ShieldCheck` icon, "You haven't blocked anyone".

**`skeleton`**: surface-strong blocks with 8px radius matching the shape of what's loading (avatar circles, row lines, card outlines). They pulse in opacity between 1 and 0.6 over 1.2s, and stay static with reduced motion. No spinners on full screens. A 20px `Loader2` spinner is allowed only inside a button while it's submitting.

**Error states:** inline `error-banner` with what happened in plain words and a "Try again" action. Never show a raw error code to students.

**Mic permission:** a full-screen explainer comes before the browser prompt. It shows a `Mic` icon in a 64px surface-soft circle, the title "Grasp needs your microphone", and one sentence on why ("so you can record your answers. Only you and friends you choose can hear them."). Then the primary button "Allow microphone" and an outline "Not now". The **denied** state replaces this with numbered, platform-specific steps (iOS Safari: aA menu, then Website Settings, then Microphone, then Allow; Chrome on Android: the lock icon, then Permissions) and a "Check again" button.

## Responsive Behavior

| Name | Width | Key Changes |
|---|---|---|
| Small phone | 320–359px | Same layout. Record button drops to 76px, the streak display to 52px, and the friends row avatars to 56px. Chips and the friends row still scroll horizontally. |
| Phone (target) | 360–430px | The design target (390px). Full layout as specified. |
| Wide (tablet / desktop) | > 430px | The app renders in a **centered 430px column** on `{colors.desktop-backdrop}`, with the column at full viewport height. The tab bar, top bar, sheets and toasts are all constrained to the column width. No multi-column layouts, no wider text, no hover-only affordances. |

### Touch Targets
- Minimum 44×44px for every interactive element. Visual size may be smaller (chips at 40px, compact buttons at 36px) only when padding extends the hit area to 44px.
- The record button is 88px and the most-tapped element in the app.
- The tab bar items cover the full cell (roughly 97×56px each on a 390px screen).
- Keep at least 8px between adjacent targets.

### Input & Platform
- No `:hover`-only actions. Any hover style must also have a pressed (`:active`) equivalent, and every action must be reachable by tap.
- Visible focus for keyboard users: a 2px ink outline with a 2px offset on `:focus-visible`.
- PWA: `display: standalone`, `theme_color` matches canvas, and the icon is an Ember rounded-square with a white `Mic`-derived glyph (no wordmark).
- Disable double-tap zoom on controls (`touch-action: manipulation`), but never disable pinch zoom on the page.

## Known Gaps

- **Waveform rendering:** decided: the bar heights are measured on the phone while recording (from the level meter's samples, 48 values from 0 to 100, loudest = 100) and stored with the clip (`peaks`). Only recording grid tiles show the waveform; players and bubbles keep the plain progress bar.
- **Avatar photos need back-end support:** this spec assumes a private `avatars` bucket at `avatars/{user_id}/{file}`, readable only by the owner and accepted friends, and an `avatar_path` column on `profiles`. Neither is in CLAUDE.md's data model yet. Photo moderation (blocking inappropriate images) is not specified.
- **Ember dark-mode contrast:** Ember text on the dark canvas is 4.1:1, below the 4.5:1 needed for small text. This spec works around it with size rules (see Colors), and every new Ember-text use should be checked against them.
- **Landscape orientation:** not designed. Content should still be usable but is not optimized.
- **Illustrations:** none. Empty states use lucide icons only. If illustrations are added later, they need their own spec and must stay flat and use only the palette above.
- **Localization:** UI copy is English-only. Long translated strings (if ever added) haven't been tested against the 320px layout.
- **High-contrast / forced-colors mode:** not specified beyond the token contrast ratios. Bubbles and chips should be checked in Windows forced-colors mode before release.
