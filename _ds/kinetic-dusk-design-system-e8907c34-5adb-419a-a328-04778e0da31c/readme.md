# Kinetic Dusk — Design System

A dark-glass dashboard language for a fitness / wellness analytics product. Warm
olive-black canvas, photographic atmosphere bleeding into the UI, glassmorphic
cards on an 8px grid, and a strict three-accent data palette.

**Mood:** nocturnal, cinematic, athletic. Moody photography meets precise data
UI — closer to a film grade than a SaaS dashboard.

---

## Sources

This system was extracted from a single self-contained reference (no separate
product codebase, Figma file, or asset library was provided):

- `Modern App Design/DESIGN.md` — the written design spec ("Kinetic Dusk").
- `Modern App Design/design-system.html` — a one-page specimen with the token
  block and worked component/chart examples. **All token values here are copied
  verbatim from that file** — it is the source of truth.

There is **one product surface**: a wellness/fitness analytics **dashboard**.
Recreated in `ui_kits/dashboard/`.

> ⚠️ No real logos, photography, or icon assets existed in the source. The
> reference fakes its "photographic hero" with layered CSS gradients (no raster
> image), and uses **emoji + unicode glyphs** as icons. This system follows that
> faithfully — see ICONOGRAPHY for the recommended upgrade path.

---

## Index — what's in this folder

**Foundations**
- `styles.css` — the entry point consumers link. Imports only.
- `tokens/colors.css` — surfaces, strokes, text, data accents, status, aliases.
- `tokens/typography.css` — Inter family, size/weight/line-height/tracking scales.
- `tokens/spacing.css` — 8px spacing grid + radius scale.
- `tokens/effects.css` — glass blur, shadows, grain, motion.
- `tokens/fonts.css` — Inter `@font-face` (via Google Fonts).
- `tokens/base.css` — reset, grain overlay, focus ring, reduced-motion.
- `tokens/type-utilities.css` — `.kd-metric`, `.kd-title`, `.kd-micro`, … helpers.

**Specimen cards** (`guidelines/`) — render in the Design System tab:
colors (surfaces / accents / text), type (metrics / roles / prompt),
spacing (scale / radius / glass).

**Components** (`components/`) — reusable React primitives:
- `actions/` — `Button`, `IconButton`, `PillField`
- `surfaces/` — `Card`, `Badge`, `Avatar`, `Identity`
- `data/` — `SegmentBar`, `MetricCard` (+ `MetricFooter`), `NavRail`

**UI kit** (`ui_kits/dashboard/`) — `index.html` + `Dashboard.jsx` + `charts.jsx`:
a full interactive recreation of the wellness dashboard.

**Skill** — `SKILL.md` makes this folder usable as a downloadable Agent Skill.

---

## CONTENT FUNDAMENTALS

How Kinetic Dusk writes copy.

- **Voice:** quiet, confident, athletic. Reads like a coach's dashboard, not a
  marketing site. Short noun phrases over sentences.
- **Person:** addresses the user as **you** ("Just ask me anything", "Hey Alvie,
  need help?"). The product refers to itself implicitly, never "we".
- **Casing:** **Title Case** for card titles and actions ("Wellness Score",
  "Create a Report", "Start Session"). **UPPERCASE** only for micro labels (axis
  ticks, units, metadata: "AVG RESTING HEART RATE"). Sentence case for body and
  trend notes ("+18m from last week", "Balanced energy and recovery state").
- **Numbers lead.** Copy serves the metric. A card is a number plus the smallest
  label that explains it: `19,840 steps`, `63 BPM`, `7h 45m`, `87 · Good
  Condition`. Units are lowercase and terse (`steps`, `min`, `BPM`, `h`/`m`).
- **Deltas are signed and short:** `+18m from last week`, `+5 vs weekly average`,
  `↗ +18m`. Positive deltas pair with lime; alerts with ember.
- **Labels are descriptive, not clever:** "Avg Focus Session", "Deep Work",
  "Recovery", "Sleep Avg". No wordplay, no exclamation marks.
- **The one expressive line** is the hero prompt — a warm greeting ("Hey Alvie,
  need help?") above a low-contrast ghost question ("Just ask me anything"). This
  is the only place the UI gets conversational.
- **Emoji:** used sparingly as iconography inside the conversational hero and as
  card-icon glyphs (🏃 🌙 🤍). Never inside body copy or metrics. (See caveat in
  ICONOGRAPHY — these are placeholders for a real icon set.)

---

## VISUAL FOUNDATIONS

- **Color vibe:** one warm dark base (`#131410`, olive-black — never pure black),
  translucent surfaces stacked over it, and exactly **three data accents** —
  ember `#FF5A1F` (protagonist), signal amber `#F0B62F`, pulse lime `#C9D94A`.
  Ember leads every card; amber and lime only support and never lead. Inactive
  data uses `--accent-rest` (10% white), never a gray hex.
- **Type:** a single grotesque family, **Inter**, across every role. Hierarchy
  comes from size + weight + color, never from mixing typefaces. Metrics are big
  and tight (44/32px, 600, −2% tracking); micro labels are tiny and open (10px,
  500, +4%, uppercase). The hero prompt is the one light, large, low-contrast
  moment (28/300 at 55% opacity, with a blinking caret).
- **Backgrounds:** no raster imagery in the source. The signature "photographic
  hero" is faked with layered radial + linear gradients (teal shadow pool, warm
  amber highlight) that **dissolve into `--bg-base` via a bottom scrim**
  (`transparent 40% → base 100%`). Never place text on a photo without that
  scrim. A subtle radial olive glow sits behind the whole app.
- **Grain:** a 5%-opacity fractal-noise overlay covers the entire canvas to match
  the photographic film grade. Applied via `body.kd-grain::before`.
- **Glass & transparency:** cards are `--surface-1` (72% α) + `backdrop-filter:
  blur(24px)` + 1px hairline + `--shadow-card`. Blur is used wherever surfaces
  overlap content; `--surface-solid` is the no-blur fallback. Nested chips use
  `--surface-2` (65% α).
- **Borders:** hairlines do the separating, not background shifts. `--stroke-
  hairline` (8% white) for card borders, dividers, footer rules; `--stroke-
  strong` (16% white) for hover borders and avatar rings.
- **Corner radii:** radius **nests downward** — card 24 → tile 16 → chip 12 →
  pill ∞. A child never has a larger radius than its parent. Everything
  interactive is a pill or a circle.
- **Shadows:** `--shadow-card` (`0 8px 32px rgba(0,0,0,.35)`) on glass cards;
  `--shadow-pop` (`0 2px 12px rgba(0,0,0,.5)`) on solid buttons. No inner
  shadows; no colored glows.
- **Charts: segments, not fills.** All data marks are rounded discrete blocks /
  ticks / stepped lines — never solid area fills or gradients inside marks. On =
  accent, dim = soft accent, off = rest.
- **Hover states:** surfaces brighten the border (hairline → strong) or step the
  fill up one surface level (surface-1 → surface-2). Accent buttons brighten
  (`filter: brightness(1.08)`). No color hue shifts.
- **Press states:** `transform: scale(0.97)` — a decisive shrink. No ripple.
- **Animation:** one easing curve, `cubic-bezier(0.22, 1, 0.36, 1)` (decisive
  ease-out). 150ms for hover/press, 280ms for reveals. The only looping
  animation is the prompt caret blink. `prefers-reduced-motion` is respected
  everywhere.
- **Layout:** the dark app **floats inside a light neutral canvas** (`#C8C8C6`)
  at card radius, with a soft drop shadow. Inside: a vertical icon nav rail, a
  12-column card grid (cards span 3–4 cols; the gauge feature card spans two
  rows), and a right-aligned toolbar at the hero/grid seam.
- **Priority signalling:** *light = priority*. The inverted aged-white treatment
  (active nav item, primary/inverse button) appears **at most twice per screen**.
  The ember accent button appears at most once per view.
- **Aged white, not pure white:** `#F2F1EB` everywhere for text and inverted
  fills — pure `#FFF` is reserved only for the gauge needle.

---

## ICONOGRAPHY

- **Current state (faithful to source):** the reference uses **emoji** as card
  icons (🏃 Activity, 🌙 Sleep, 🤍 Heart) and **unicode glyphs** as UI controls
  (`⌕` search, `✎` compose, `⌂` home, `◉ ▥ ▤ ❋` nav, `▾` chevron, `＋` add,
  `▥` insights, `⚙` settings, `◑` logo mark). No icon font, SVG sprite, or PNG
  icon set ships with the system.
- **Style:** monochrome line/solid glyphs rendered in aged white or, when active,
  inverted to dark-on-white. Icons live in 42px circular glass buttons (nav,
  toolbar) or 36px rounded chips (card headers).
- **No real logo asset exists.** The dashboard uses a `◑` glyph in an aged-white
  circle as a stand-in wordmark/brandmark.
- **⚠️ Recommended upgrade (flagged substitution):** emoji-as-icons render
  inconsistently across platforms and don't match the precise, athletic tone.
  For production, swap to a thin-stroke line set — **Lucide** (`lucide.dev`) or
  **Phosphor** at "regular"/"light" weight is the closest match to this
  language. Keep them monochrome (`currentColor`), 1.5px stroke, in the same
  42px circle / 36px chip housings. When you do, replace the glyph strings passed
  to `IconButton`, `NavRail` items, and `MetricCard`'s `icon` prop.

---

## Usage rules (quick reference)

1. **One ember lead per card.** Everything else neutral or rest-state.
2. **Segments, not fills.** Rounded discrete marks only.
3. **Radius nests downward.** 24 → 16 → 12 → pill.
4. **Hairlines separate zones** — not background shifts.
5. **Light = priority.** Inverted aged-white treatment at most twice per screen.
6. **Micro labels are uppercase**, 10/500, +4% tracking, tertiary.
7. **Photography is graded and scrimmed** before anything sits on it.
8. **Aged white, not pure white** (`#F2F1EB`) everywhere but the gauge needle.

---

## Consuming this system

Link the single entry point and read components off the compiled namespace:

```html
<link rel="stylesheet" href="styles.css">
<script src="_ds_bundle.js"></script>
<script>
  const { Button, Card, MetricCard, SegmentBar } = window.KineticDuskDesignSystem_e8907c;
</script>
```

Add `class="kd-grain"` to `<body>` for the film grain overlay.
