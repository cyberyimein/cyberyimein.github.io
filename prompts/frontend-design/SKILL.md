---
name: editorial-calm-ui
description: Personal frontend design system for web apps, local AI tools, dashboards, and research/report pages. Establishes a unified "Warm Editorial" aesthetic with crisp, restrained geometry (never over-rounded/bubbly), flexible color guidelines (choose project-fitting palettes rather than fixed colors), and two scenario modes—Mode A: Calm Tooling App and Mode B: Editorial Report / Monitor. Use when building or restyling personal projects to keep visual craft consistent across agents.
---

# Personal Frontend Design System — Warm Editorial × Calm Tooling

> Purpose: Give coding agents complete, concrete visual and interaction context so every personal web project shares one cohesive, calm, high-craft aesthetic.
> Tone: Independent editorial publication meets precision local engineering tool. Warm, airy, quiet, never flashy or generic SaaS.

---

## 1. Visual Philosophy & Mode Selection

1. **Warm paper, not clinical white**: Avoid harsh `#ffffff` backgrounds and cold blue-gray SaaS palettes. Build depth from warm ivory/bone paper, lifted paper cards, and soft stone borders.
2. **Editorial × Engineering typographic tension**: Pair an expressive **serif** for headings, page titles, and narrative copy with a crisp **monospace** for navigation, status indicators, metadata, numbers, and technical labels. This contrast is the signature of the entire system.
3. **Quiet chrome, clear hierarchy**: Rely on `1px` warm borders, generous whitespace, and restrained accent colors—never flashy gradients or visual clutter.
4. **Crisp over bubbly (strict radius discipline)**: Over-rounded UI looks cheap and consumer-toyish. Keep corners tight and architectural (`6–10px` in Mode A; `0–4px` in Mode B). Never inflate cards, topbars, banners, inputs, or suggestion chips into `20px+` bubbles or `999px` pills.

### Choose the Right Mode for the Project

| Mode | Best For | Visual Signature |
| :--- | :--- | :--- |
| **Mode A — App & Workbench** (Default) | Interactive AI tools, chat workspaces, local harnesses, multi-tab admin dashboards | Warm light paper canvas + subtle dual-corner ambient wash, frosted topbar, **crisp restrained radii (`6–12px`)**, dark-ink primary CTA + restrained project accent |
| **Mode B — Editorial Report & Monitor** | Small project report pages, research/forecast monitors, document-like metric boards, single-purpose readouts | Flat warm paper canvas (no glass float or glow), sharp/micro radii (`0–4px`), hairline topbar, **oversized serif hero headline**, calm editorial palette |

---

## 2. Color Guidelines & Token Architecture (Flexible, Not Locked)

Do **not** force every project into the exact same colors. Choose a palette that fits the project's domain and mood while staying inside these guardrails:

1. **Warm Paper Canvas (Base & Surfaces)**:
   - Use warm, low-saturation light neutrals (ivory, bone, linen, warm alabaster; lightness ~`94%–99%`) instead of clinical `#ffffff` or cold blue-gray SaaS backgrounds.
   - Separate layers with 2–3 subtle tonal steps (`--bg`, `--surface`, `--surface-muted`) and quiet `1px` hairlines (`--line`, `--line-strong`), not heavy shadows.
   - In **Mode A**, you may add a barely perceptible dual-corner ambient wash at the top of the viewport using two ultra-soft tints derived from your chosen palette (daylight-on-paper feel, never neon). In **Mode B**, keep the canvas flat and solid like printed paper.
2. **Tinted Deep Ink (Text & Primary Chrome)**:
   - Use a deep, slightly tinted ink (charcoal, forest ink, slate-indigo, warm espresso; lightness ~`10%–18%`) rather than harsh pure `#000000`.
   - Maintain crisp readability (body contrast `>= 4.5:1`) with calm muted neutrals for secondary copy.
3. **Project-Specific Accent Freedom**:
   - Pick **1 primary accent** (and optionally **1 quiet secondary accent**) tailored to the project—for example: slate-blue & teal, forest green & terracotta, indigo & ochre, burgundy & warm bronze, or deep cyan & sand.
   - Keep saturation **restrained and editorial** (earthy, mineral, or ink-like—never fluorescent or hyper-saturated).
   - Keep `85%+` of the screen neutral paper and ink; spend the accent intentionally on focal triggers, active states, key metrics, or chart highlights.
   - Derive ultra-soft wash tints (`--accent-soft`, etc.) from your chosen accent for focus rings, selected rows, and quiet status pills.
4. **Calm Semantic Colors**:
   - Success, warning, and danger states should feel grounded and natural (muted green, warm amber, brick/crimson), never neon.

### Required Semantic CSS Token Structure

Define your chosen palette through clean semantic variables in `:root`:

```css
:root {
  color-scheme: light;

  /* Surfaces (warm light neutrals) */
  --bg: /* warm paper canvas */;
  --surface: /* lifted card/panel surface */;
  --surface-muted: /* subtle recessed surface / icon tile / tab tray */;

  /* Ink & Text (deep tinted ink + calm muted grays) */
  --ink: /* primary dark ink for strong text & primary CTA */;
  --text: /* body text */;
  --muted: /* secondary text */;
  --subtle: /* tertiary metadata */;

  /* Borders */
  --line: /* quiet 1px structural border */;
  --line-strong: /* hover / active border */;

  /* Project Accent & Soft Washes (choose freely per project) */
  --accent: /* primary project accent */;
  --accent-2: /* optional secondary accent */;
  --accent-soft: /* ultra-soft wash for focus halos & highlights */;
  --ok: /* grounded success */;
  --warning: /* muted amber */;
  --danger: /* grounded red */;

  /* Elevation & Restrained Radii (never bubbly) */
  --shadow-soft: 0 10px 28px rgba(31, 32, 35, 0.05), inset 0 1px rgba(255, 255, 255, 0.86);
  --shadow-float: 0 16px 36px rgba(31, 32, 35, 0.12);
  --radius-xs: 4px;   /* badges, chips, tags (Mode B max) */
  --radius-sm: 6px;   /* buttons, inputs, active tab segments */
  --radius-md: 8px;   /* nav items, icon buttons, tab trays, icon tiles */
  --radius-lg: 10px;  /* cards, banners, floating topbar (Mode A) */
  --control-radius: 12px; /* bottom composer bar (max container radius) */
  /* Reserve 999px strictly for 7px status dots and a single circular icon send button—never for text buttons, chips, or cards. */

  /* Typography */
  --font-display: "Bradford LL", "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", Times, serif;
  --font-ui: "Red Hat Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, ui-monospace, monospace;
  --font-sans: "Segoe UI Variable Display", "Segoe UI Variable", "Segoe UI", Aptos, "Helvetica Neue", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
}
```

### Reference Palettes (Inspiration Only — Adapt Freely)

- **Example 1 — Ivory × Charcoal & Blue-Teal (great for Mode A tools)**:
  - Canvas `#fbfaf7`, Surface `#fffefd`, Muted `#f5f4ef`, Line `#e3e0d8`, Ink `#191a1d`, Accent `#2563eb` / `#0f766e`, optional soft corner wash `#fff4d8` + `#e4f6f2`.
- **Example 2 — Bone Paper × Botanical Forest & Terracotta (great for Mode B reports)**:
  - Canvas `#f4f3ea`, Surface `#fbfaf4`, Deep paper `#eeeee2`, Line `#d7d9cc`, Forest ink `#28342d` / `#405a49`, Sage `#829784`, Terracotta `#a77662`, Green wash `#edf1e9`.
- **Other valid directions**: Warm linen + deep indigo & ochre; pale sand + oxblood & muted olive; warm stone + cobalt & slate.

---

## 3. Typography System

Apply crisp rendering globally:

```css
body {
  color: var(--text);
  font-family: var(--font-display);
  font-variation-settings: "opsz" 28;
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}
```

| Role | Font Variable | Usage |
| :--- | :--- | :--- |
| **Display & Narrative** | `var(--font-display)` | Page titles (`h1`/`h2`), empty-state greetings, card titles, prose, conversational content |
| **UI & Metadata** | `var(--font-ui)` | Top navigation tabs, brand subtitles, status badges, model/version IDs, shortcut hints, counts, kickers |
| **Dense Controls & Forms** | `var(--font-sans)` | Secondary helper text, dense form inputs, tooltips, long tables where serif hurts scannability |

- **CJK compatibility**: When rendering Chinese or Japanese alongside this stack, append clean serif/sans fallbacks (`"Hiragino Mincho ProN", "Noto Serif JP", "Noto Serif SC"` for display; `"Hiragino Sans", "Noto Sans JP", "Noto Sans SC"` for sans) without replacing the Latin primary fonts.

---

## 4. Core Component Blueprints

### A. Floating Glass Topbar (Mode A)
- Detached from viewport edges with outer margin (`10–14px`), `border-radius: 10–12px`, `border: 1px solid rgba(227, 224, 216, 0.85)`.
- Translucent warm surface (`rgba(255, 254, 253, 0.86)`) + `backdrop-filter: blur(20px)` + `var(--shadow-soft)`.
- **3-zone layout**:
  - **Left**: Small crisp icon badge (`34–38px`, `border-radius: 8px`) + Serif brand title + small Mono subtitle (`var(--muted)`).
  - **Center**: Horizontal mono nav tabs (`.nav-tab`, `min-height: 36–38px`, `padding: 0 14px`, `border-radius: 6–8px`, `font-family: var(--font-ui)`, `font-size: 14px`). Hover/active fills with soft stone `#f5f4eff0` and darkens text to `var(--text)`—no heavy underlines or loud color blocks.
  - **Right**: Compact mono status items with `7px × 7px` circular status dots (`--ok`, `--danger`, `--subtle`) + square icon-only utility buttons (`34–36px`, `border-radius: 8px`, `1px solid var(--line)`).

### B. Buttons & Controls
- **Primary action (management / creation, e.g., `+ New item`)**: Solid `var(--ink)` background, `#fffefd` text, `border-radius: 6–8px`, subtle lift on hover.
- **Focal trigger (e.g., compact Send / Run icon button)**: `linear-gradient(135deg, var(--accent), var(--accent-2))`, white icon, `border-radius: 8px` (or `999px` only if a single small circular icon button), soft tinted shadow `0 8px 20px rgba(37, 99, 235, 0.16)`.
- **Secondary / Ghost button & Prompt Chips**: `var(--surface-muted)` or transparent with `1px solid var(--line)`, `border-radius: 6px`, darkens border to `var(--line-strong)` on hover. Never style prompt suggestions or tags as `999px` pills.
- **Segmented Tab Control**: Outer crisp tray (`background: var(--surface-muted)`, `border: 1px solid var(--line)`, `padding: 3px`, `border-radius: 8px`); active segment is `var(--surface)` with `border-radius: 6px` and subtle border/shadow.

### C. Cards & List Items
- Background `var(--surface)` (or `rgba(255, 254, 253, 0.88)`), `border: 1px solid var(--line)`, `border-radius: 10–12px`, generous padding (`18–20px`).
- Hover state: subtle border tint (`var(--line-strong)`) and very gentle lift/shadow (`transition: 140–180ms ease`), never jarring scale jumps.
- **Standard resource/item card**: Left crisp icon tile (`38–42px`, `background: var(--surface-muted)`, `border-radius: 8px`) + center stack (bold serif title, muted 1-line summary, mono metadata row separated by `·`) + right subtle chevron (`>`).

### D. Floating Composer / Command Bar
- Anchored near bottom with generous side margins and max-width (`720–840px`), `border-radius: var(--control-radius)` (`12px`, crisp rounded rectangle—never an inflated `24px+` capsule), `background: rgba(255, 254, 253, 0.92)`, `border: 1px solid var(--line)`, `backdrop-filter: blur(18px)`, `var(--shadow-soft)`.
- Focus ring uses soft halo: `box-shadow: 0 0 0 3px var(--accent-soft)` and `border-color: var(--line-strong)`.

### E. Drawers & Side Inspectors
- Sticky frosted header (`background: #fffefde0`, `backdrop-filter: blur(20px)`, `border-bottom: 1px solid var(--line)`).
- Small mono uppercase kicker above serif drawer title.

---

## 5. Standard Page Layouts

Adapt cleanly to the project's domain using one of these two primary shells (or combine them across tabs):

1. **Focused / Conversational Shell (Mode A)**:
   - Full-viewport grid (`grid-template-rows: auto minmax(0, 1fr) auto`, `height: 100dvh`).
   - Empty state: Centered crisp emblem badge (`~88–96px`, `border-radius: 14–16px`, subtle glass/tint gradient), large serif greeting (`32–40px`), single muted subtitle line, abundant breathing room.
   - Bottom-pinned floating composer bar (`border-radius: 12px`).
2. **Workspace / Management Dashboard Shell (Mode A)**:
   - Centered max-width container (`960–1120px`), generous vertical rhythm (`24–32px` section gaps).
   - Header row: Large serif page title (`28–34px`) on the left, single dark-ink primary CTA button (`border-radius: 6–8px`) on the right.
   - Optional full-width alert/config banner card (`border-radius: 10px`, inline input + secondary button).
   - Segmented tabs above a 2-column responsive card grid (`grid-template-columns: repeat(2, minmax(0, 1fr))`, `gap: 16px`, collapsing to 1 column below `820px`).
3. **Editorial Report / Document Monitor Shell (Mode B)**:
   - Single-column centered reading flow (`max-width: 960–1120px`), top bar separated by a clean `1px solid var(--line)` bottom rule (left small emblem + serif title + mono tagline; right single crisp outlined action button like `Refresh`).
   - **Document Hero**: Uppercase mono kicker (`PROJECT / DAILY MONITOR`, `11–12px`, tracked out), followed by an **oversized serif display headline** (`44–64px`, tight line-height `1.05–1.12`, e.g., *"Where the next close may settle."*), followed by a 1–2 line muted serif lead paragraph.
   - **Metadata Summary Box**: Left-aligned paper box (`--paper`, `1px solid var(--line)`) listing stacked mono key/value blocks (`LAST PUBLISHED RUN`, `BUNDLE`, `SOURCE`).
   - **Metric & Summary Card Row**: 3-column crisp paper cards (`border: 1px solid var(--line)`, active/selected card highlighted with `var(--accent-soft)` background and stronger ink border), featuring serif/mono ticker title, small uppercase mono status pill (`READY`), large tabular mono figures, and muted mono footer line.
   - **Detail Section**: Mono section kicker + serif section heading on the left, crisp segmented switcher (`SPY | QQQ | IWM` — active item filled with solid `var(--ink)`) on the right, followed by KPI tiles and clean analytical charts.

---

## 6. Motion & Responsiveness

- **Motion**: Fast, quiet, tactile (`140ms–200ms ease`). Use opacity, background tint, and border transitions. Avoid bouncy spring animations or decorative infinite loops (except subtle status pulses when actively streaming/connecting).
- **Breakpoints**:
  - `<= 1300px`: Tighten topbar grid tracks and horizontal padding.
  - `<= 820px`: Collapse 2-column card grids to 1 column; wrap topbar nav onto a second row cleanly inside the floating bar.
  - `<= 720px` / `<= 460px`: Reduce outer padding (`12–16px`), keep tap targets `>= 40px`, stack inline form banners vertically.

---

## 7. Anti-Patterns (Do Not Do)

- **Do not over-round the UI ("bubbly pill" syndrome)**: Avoid `16px–28px` corner radii on cards, topbars, banners, inputs, or emblems, and never style text buttons, badges, or prompt suggestion chips as `999px` pills. Tight, architectural radii (`6–12px` in Mode A, `0–4px` in Mode B) are mandatory.
- **Do not** default to generic Tailwind slate/gray-900 dark mode or neon cyberpunk gradients unless the user explicitly asks for a dark theme.
- **Do not** use heavy drop shadows (`rgba(0,0,0,0.25+)`), thick `2px+` borders, or saturated multi-color badges everywhere.
- **Do not** mix competing saturated accent colors on the same screen—keep `85%+` of the interface neutral paper and deep ink, and reserve your chosen project accent strictly for focal triggers, active states, or data highlights.
- **Do not** pack dense text or cramped tables without breathing room; prefer clean cards, clear mono metadata, and generous padding.
- **Do not** drop the serif + mono pairing for all-sans generic UI—the typographic contrast is essential to the identity.

---

## 8. Pre-Delivery Visual Check

- [ ] Mode matches the project: Mode A (warm paper + subtle corner wash + frosted topbar) for interactive tools, or Mode B (flat warm paper + oversized serif hero + `0–4px` sharp geometry) for reports/monitors.
- [ ] Color palette follows the guidelines (warm light paper base, deep tinted ink, restrained project-appropriate accent, no neon or harsh pure-white/pure-black).
- [ ] Radii are disciplined and crisp (`<= 12px` in Mode A, `<= 4px` in Mode B); zero bubbly `20px+` cards or `999px` text pills.
- [ ] Headings/titles use the serif display stack; navigation, statuses, numbers, and technical metadata use the monospace UI stack.
- [ ] Borders stay quiet (`1px solid var(--line)`) with generous padding and clean mobile collapse below `820px`.
