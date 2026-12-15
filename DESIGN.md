---
name: docproc
description: Signal-first extraction workstation for ML engineers reviewing invoice data.
colors:
  ground: "#f7f7f5"
  surface: "#ffffff"
  shell: "#111827"
  shell-raised: "#1f2937"
  border: "#e5e7eb"
  border-subtle: "#f3f4f6"
  text-primary: "#111827"
  text-secondary: "#374151"
  text-tertiary: "#6b7280"
  text-muted: "#9ca3af"
  amber: "#f59e0b"
  amber-bg: "#fffbeb"
  amber-border: "#fde68a"
  amber-text: "#92400e"
  green: "#10b981"
  green-bg: "#d1fae5"
  green-text: "#065f46"
  red: "#ef4444"
  red-bg: "#fee2e2"
typography:
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.09em"
  caption:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "5px"
  md: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.shell}"
    textColor: "#ffffff"
    rounded: "6px"
    padding: "9px 24px"
  button-primary-hover:
    backgroundColor: "{colors.shell}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    rounded: "6px"
    padding: "6px 14px"
  button-ghost-hover:
    backgroundColor: "{colors.border-subtle}"
  log-action:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  log-action-review:
    backgroundColor: "{colors.amber-bg}"
    textColor: "{colors.amber-text}"
  field-card:
    backgroundColor: "{colors.surface}"
    rounded: "7px"
    padding: "12px 14px"
  field-card-flagged:
    backgroundColor: "{colors.amber-bg}"
---

# Design System: docproc

## Overview

**Creative North Star: "The Signal Log"**

docproc is a minimal workstation built for signal clarity — the developer equivalent of a clean instrument panel. The near-white ground (#f7f7f5) is not decorative warmth; it is a neutral field that lets the two semantic accents (amber, green) carry the entire information weight of the interface. Everything else runs in dark slate or neutral grey. The experience is deliberately dense and unhurried by decoration: drop a file, watch the log row settle, correct if needed, confirm it's clean.

The shell (#111827) anchors authority at the top and in primary buttons. It is not an accent; it is the structural material of the interface. Amber (#f59e0b) means something is unresolved. Green (#10b981) means it passed. These two signals are mutually exclusive on any given row or card and they never appear for decorative purposes.

The type scale is small and compressed: 13px body, 11px uppercase labels with letter-spacing. This density fits a developer tool where the user processes many rows quickly and needs to scan rather than read. Inter is the ideal pairing, but the system ships with the system UI stack — the density rules hold regardless of the font resolved by the browser.

**Key Characteristics:**
- Near-flat surfaces with one ambient hover shadow
- Semantic color is the only chromatic signal — no decorative palette
- Dense 13px body / 11px label type scale; uppercase labels with letter-spacing throughout
- 740px centered content column with a 480px right-side review drawer
- Signature element: 8px status dot that fills amber (flagged) or green (passed)

## Colors

The palette is two-accent semantic: shell-black for structure, amber for warning, green for passed, red reserved for system errors only.

### Primary
- **Shell Black** (`#111827`): Topbar background, primary button fill, primary text. The structural material of the interface — appears in every topbar and every primary action.
- **Shell Raised** (`#1f2937`): Secondary shell surface, used for the topbar chip only.

### Secondary
- **Signal Amber** (`#f59e0b`): The only warning accent. Appears as the status dot fill, row/card border highlight, and log-action button tint on flagged rows. Never decorative.
- **Signal Amber Background** (`#fffbeb`): Warm-tinted card background behind all flagged states.
- **Signal Amber Border** (`#fde68a`): Dashed border highlight on flagged rows and field cards.
- **Signal Amber Text** (`#92400e`): Deep amber for text on amber backgrounds — badge labels, action button text, field labels in flagged state.

### Tertiary
- **Signal Green** (`#10b981`): Passed/confirmed state. Status dot fill and inline all-clear banner.
- **Signal Green Background** (`#d1fae5`): Tinted background for the all-clear confirmation banner.
- **Signal Green Text** (`#065f46`): Deep green for text on green backgrounds.

### Neutral
- **Ground** (`#f7f7f5`): Page background. Warm near-white — slightly warmer than pure white to reduce eye strain during extended sessions.
- **Surface** (`#ffffff`): Card and panel background. Used for log rows, field cards, drawer body, and input backgrounds.
- **Border** (`#e5e7eb`): Standard stroke on interactive elements (inputs, hover-state rows, the log divider).
- **Border Subtle** (`#f3f4f6`): Default resting border on log rows — lighter than border, creates the card shape without competing with content.
- **Text Primary** (`#111827`): Body text, filenames, field values.
- **Text Secondary** (`#374151`): Supporting text, button labels, metadata inside drawers.
- **Text Tertiary** (`#6b7280`): Section labels, section header counts, placeholder states.
- **Text Muted** (`#9ca3af`): Timestamps, fine metadata.
- **Red** (`#ef4444`): System error only — upload failures, API errors, inline field validation failures. Not a design accent.
- **Red Background** (`#fee2e2`): Error banner fill.

### Named Rules

**The Two-Accent Rule.** Amber and green are the only chromatic accents in the interface. Amber means unresolved; green means confirmed clean. No third accent exists, and neither color appears for decorative or branding purposes.

**The Shell Default Rule.** Primary actions use shell black (#111827) as button background — not an accent color. The shell runs the interface; accents annotate data quality only.

**The Red-Last Rule.** Red appears only on system errors (network, upload, validation). It is never used for field warnings; those use amber. A red surface means the system failed, not the data.

## Typography

**Body Font:** system-ui, -apple-system, 'Segoe UI', sans-serif (resolved from the native stack)

**Character:** Utility-first system UI rendering. The lack of a custom web font is intentional for a developer tool — it loads fast, respects the user's display settings, and keeps the density honest without webfont rendering delays.

### Hierarchy

- **Title** (600 weight, 14px, line-height 1.4): Drawer title (filename), dropzone instruction text. Appears sparingly — only where a named artifact or section needs a header.
- **Body** (400 weight, 13px, line-height 1.5): Log row filenames (500 weight medium variant), extract/save button labels, drawer body text. The primary reading size.
- **Caption** (400 weight, 12px): Dropzone sub-label, dropzone Browse button. Supporting copy below primary elements.
- **Label** (600 weight, 11px, letter-spacing 0.09em, uppercase): Section headers ("NEW EXTRACTION", "RECENT EXTRACTIONS"), field card labels, status badge text. All uppercase with tracked spacing — the system's distinctive density signal.
- **Meta** (400 weight, 11px): Timestamps, row counts, drawer metadata line, topbar chip, status badge text.

### Named Rules

**The Uppercase Label Rule.** Every section heading and field label is 11px 600-weight uppercase with 0.07–0.09em letter-spacing. This is the system's primary typographic identity signal. No section heading uses title case or a larger size.

## Layout

The layout is a single centered column at 740px maximum width, with a 48px sticky topbar and an overlay drawer at 480px.

The topbar (48px, `z-index: 40`) stretches full-width in shell black with 24px side padding. The logo sits left; the model chip sits right via a flex spacer. It is sticky so the brand and schema label remain anchored during log scrolling.

Below the topbar, the stage wraps in a centered flex column (`padding: 40px 24px 0`). The upload stage — label, dropzone (220px tall), selected-file row — appears first, then a ruled horizontal divider, then the extraction log. All elements are constrained to `max-width: 740px`. Log rows stack with a 3px gap; the list pads 48px at the bottom to avoid content being cut by browser chrome.

The review drawer (`width: 480px`) is `position: fixed` at the right edge, full viewport height, z-index 51, with a dimmed backdrop at z-index 50. It overlays the log rather than splitting it — the log remains visible and readable through the backdrop.

No breakpoints are defined. The system is desktop-first with no mobile layout targets.

**Spacing rhythm:** 4 / 8 / 12 / 14 / 20 / 24 / 40px. The 11px and 14px inner paddings on log rows and field cards are the characteristic "tight but not cramped" density of the system.

## Elevation & Depth

The system is near-flat. Surfaces at rest are borderlined with subtle strokes rather than lifted by shadow. One ambient shadow token exists (`0 1px 3px rgba(0,0,0,.07), 0 1px 2px rgba(0,0,0,.05)`) and it appears only on log row hover — a minimal lift signal to confirm the row is interactive.

The drawer uses a directional left-edge shadow (`-4px 0 24px rgba(0,0,0,.08)`) to separate it from the log it overlays. This is the only structural shadow in the system.

### Shadow Vocabulary

- **Hover lift** (`box-shadow: 0 1px 3px rgba(0,0,0,.07), 0 1px 2px rgba(0,0,0,.05)`): Log row hover state only. Signals interactivity without lifting the row visually at rest.
- **Drawer edge** (`box-shadow: -4px 0 24px rgba(0,0,0,.08)`): Left edge of the review drawer. Provides spatial separation from the overlaid log.
- **Drawer backdrop** (`background: rgba(17,24,39,.25)`): Semi-transparent overlay behind the drawer. Uses the shell color at low alpha to dim the log.

### Named Rules

**The Flat-By-Default Rule.** Surfaces carry no shadow at rest. Shadow appears only as a state response — hover on log rows, the drawer edge — never as ambient decoration.

## Shapes

The system uses gently rounded corners (5–8px) with a consistent small-radius vocabulary. No sharp right angles on interactive surfaces and no large pill shapes.

- **Standard radius (8px, `--radius`)**: Dropzone, upload-error/drawer-error banners, field inputs, all-clear confirmation. The outer envelope of major containers.
- **Card radius (7px)**: Log rows and field cards. Slightly tighter than the standard token; hardcoded in component styles.
- **Button radius (6px)**: Primary and ghost buttons. One step tighter than cards.
- **Small radius (5px, `--radius-sm`)**: Log action buttons, field input. The minimum rounded edge — still friendly, never sharp.
- **Chip radius (4px)**: Topbar model chip. The tightest surface; signals it is a metadata label, not an action.
- **Full circle**: Status dot (8×8px, `border-radius: 50%`). The signature shape — a circle is unambiguous as a state indicator.

The border strategy is stroke-first: surfaces are defined by thin borders (1px) rather than shadow. Flagged states shift border color from the subtle default to amber (`#fde68a`), making the state readable from the border alone.

## Components

### Topbar

The shell-black navigation bar (48px, sticky). Left: logotype in 13px 700-weight uppercase with 0.07em letter-spacing, white. Right: model chip in 11px text-muted on shell-raised background (4px radius, `4px 10px` padding). No hover states — the topbar is structural, not interactive.

### Dropzone

The primary action target (740px wide, 220px tall). White surface with a 2px dashed border (`--border`). Centered column layout: 44px icon circle (border-subtle fill, upload SVG stroke in text-secondary), 14px 500-weight instruction text, 12px sub-label in text-muted, then the Browse button.

Hover and drag-over states shift border to `#93c5fd` and background to `#eff6ff` — a blue-tinted highlight that is the only blue in the system (not tokenized; exists only on this component's interaction state).

### Buttons

Shape: 6px radius across all button variants. Transition: `opacity 0.15s`.

- **Primary** (`.browse-btn`, `.extract-btn`, `.btn-primary`): Shell black background (#111827), white text. `9px 24px` padding for extract-btn; `6px 14px` for btn-primary (drawer actions); `7px 18px` for browse-btn. Hover: `opacity: 0.85`. Disabled: `opacity: 0.45`, `cursor: not-allowed`.
- **Ghost** (`.btn-ghost`): White background, text-secondary text, 1px border stroke. `6px 14px` padding. Hover: border-subtle background fill.
- **Log Action** (`.log-action`): 11px 600-weight, 5px radius, `4px 10px` padding. Default: white/border. Review variant: amber-bg / amber-text / amber-border tint — the amber color signals there is work to do.

### Log Rows

The core repeated pattern of the interface. White card (`11px 14px` padding, 7px radius, 1px border-subtle). Flex row: status dot → filename → status badge → timestamp → action button.

Flagged variant shifts to amber-bg with amber-border stroke — the entire row changes color, not just the badge.

Hover state adds the ambient lift shadow and shifts border from border-subtle to border.

Transition: `border-color 0.12s, box-shadow 0.12s` — fast enough to feel instant, slow enough to be perceptible.

### Status Dot

The system's signature component. An 8×8px circle (`border-radius: 50%`, `flex-shrink: 0`) at the left edge of every log row:

- **Gray** (`--border-subtle` background): Processing — extraction in flight, fields not yet populated.
- **Amber** (`#f59e0b`): Flagged — one or more fields need review.
- **Green** (`#10b981`): Passed — all fields validated clean.

The dot carries the same state as the status badge but reads faster at a glance across a dense log.

### Status Badges

11px 600-weight text in a `2px 8px` padded pill (`border-radius: 10px`):

- **Passed**: green-bg background, green-text color.
- **Flagged**: amber-bg background, amber-text color, 1px amber-border stroke.
- **Loading**: border-subtle background, text-tertiary color.

### Review Drawer

Fixed right-side panel (480px wide, full height). White surface, 1px left border, directional shadow. Z-index 51 over a 50-z backdrop.

Header (`20px 24px 16px` padding, 1px bottom border): filename title (14px 600-weight, truncated), meta line (11px text-tertiary), action buttons row. Close icon button positioned absolute at top-right (20px top, 20px right).

Body (`20px 24px` padding, `10px` gap, scrollable): field cards stacked vertically, all-clear banner if no flags, error message if save fails.

Entrance animation: `translateX(100%) → translateX(0)` over 0.2s ease (`drawer-slide-in`). Backdrop fades from opacity 0 to 1 over 0.2s ease (`backdrop-fade`). No reduced-motion override is implemented in the shipped build.

### Field Cards

White card (7px radius, `12px 14px` padding, 1px border). Two-row layout: label (11px 600-weight uppercase, 0.07em letter-spacing, text-tertiary) then value (14px 500-weight, text-primary).

Flagged variant: amber-bg, amber-border stroke, amber-text label color. Below the value: warning message in `#d97706` (amber-600) with a ⚠ prefix. Below the warning: a correction input (34px height, `0 10px` padding, 5px radius, `#fbbf24` amber border). Focus state on input: amber border + `0 0 0 2px #fef3c7` focus ring (amber-50 shadow).

### Inputs

Used only as inline correction fields within flagged field cards. 34px height, 13px font-size, 5px radius, amber-tinted border (`#fbbf24`) at rest — this distinguishes them from neutral inputs by using the warning accent as the stroke, signaling these fields need attention.

## Do's and Don'ts

### Do:
- **Do** use shell black (#111827) as the background for all primary action buttons — including "Extract", "Save corrections", and "Browse files".
- **Do** use amber (`#f59e0b`) exclusively for validation failures and fields needing review. Amber means "needs human attention."
- **Do** use the 11px uppercase label style (600 weight, 0.09em letter-spacing) for every section heading and every field label. Never use title case or a larger size for section headers.
- **Do** keep the status dot as the leading element in log rows. Its semantic color (gray/amber/green) must always reflect the extraction's current state.
- **Do** apply the flagged row treatment (amber-bg background + amber-border stroke) to both the log row and the field card simultaneously when a flag is present.
- **Do** use the 740px centered column for all page content; the drawer overlays at 480px and does not compress the column.

### Don't:
- **Don't** use amber or green as decorative colors, button fills, or brand accents. Both colors appear only as semantic extraction-state signals.
- **Don't** introduce a third chromatic accent. The system is intentionally two-accent (amber + green); a third color breaks the signal contract.
- **Don't** add shadows to surfaces at rest. The hover lift shadow on log rows is the only ambient elevation; structural surfaces (topbar, cards, drawer) define themselves with borders, not shadows.
- **Don't** use red for field warnings or data quality issues. Red is reserved for system errors (network failures, API errors). Amber carries data quality signals.
- **Don't** reduce the type scale below 11px or introduce a custom web font without reassessing the density grid. The system-UI stack and 13px/11px scale are co-designed.
- **Don't** place the drawer beside the log in a split-pane layout. The drawer overlays the log and is dismissed to return to it; the two panels do not coexist at equal weight.
