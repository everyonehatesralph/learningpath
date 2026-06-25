# Design System: Peech — Living Learning Worlds

> Source of truth for generating new Peech screens (in Stitch or by hand). Peech is a
> children's learning platform whose every collection is a **living, game-quality world** —
> a water ecosystem, a deep-space galaxy, a moonlit mountain expedition, a heritage railway —
> wrapped in one calm, premium dashboard shell ("Square UI"). New UI must feel like it belongs
> to that shell: quiet chrome, confident hierarchy, and worlds that are never, ever static.
>
> **Legend:** values marked **(as-built)** match the current codebase. Values marked
> **(recommended)** are the premium evolution this system prescribes — adopt them for new work.

---

## 1. Visual Theme & Atmosphere

A dark-first, cinematic interface where a **restrained dashboard frame** holds **richly alive
worlds**. The chrome is hushed and architectural — a 230px sidebar and a single floating, rounded
content card with a hairline border. Inside that card, the worlds breathe: water ripples under the
cursor, stars drift, fireflies wake at night, nodes bob on the current. The feeling is a planetarium
at dusk — composed and grown-up at the edges, full of wonder in the middle.

- **Density: 3 / 10** — Airy and uncluttered. This is a kid-facing product; whitespace is oxygen.
  The chrome never competes with the world it frames.
- **Variance: 7 / 10** — Confidently asymmetric. Hand-laid node paths, off-axis platforms, and
  staggered timing. Nothing is a centered, evenly-spaced grid.
- **Motion: 9 / 10** — The soul of the product. Perpetual ambient life is mandatory, not decorative.
  A still Peech screen is a broken Peech screen.

---

## 2. Color Palette & Roles

Dark is the primary surface; light is a fully supported peer. Never pure black.

### Chrome — Dark (default)
- **Shell Black** (`#0d0f13`) — App background behind the card.
- **Stage Black** (`#0b0e13`) — Content-card fill; the canvas worlds paint over.
- **Topbar Slate** (`#0e1117`) — Header bar fill.
- **Card Graphite** (`#14171d`) — Raised surfaces: menus, sheets, popovers.
- **Ink** (`#eef1f6`) — Primary text and chrome glyphs.
- **Muted Steel** (`#8b93a1`) — Secondary text, metadata, inactive nav labels.
- **Hairline** (`rgba(255,255,255,0.08)`) — Card borders, 1px structural dividers.

### Chrome — Light
- **Mist** (`#e9edf3`) — Shell background.
- **Paper** (`#f5f7fb`) — Content-card fill.
- **Pure** (`#ffffff`) — Topbar and raised surfaces.
- **Graphite Ink** (`#1a1d24`) — Primary text. (never `#000000`)
- **Cool Steel** (`#6b7280`) — Secondary text.
- **Hairline Light** (`rgba(0,0,0,0.08)`) — Borders.

### Accent — singular, warm, ownable
- **Apricot** (`#E9915C`) — **(recommended)** The one brand accent: CTAs, active nav, focus rings,
  the "live" invitation glow. Saturation ~76% — warm but calibrated, derived from the peach mark.
- **Ember** (`#D9774E`) — **(recommended)** Pressed/active depth of Apricot. Tactile, not glowing.
- **Iris** (`#7c5cff`) — **(as-built)** The current purple accent. It reads as generic "AI purple"
  and is the one thing this system moves away from — migrate active states to Apricot.

### Brand mark gradient (logo only)
- **Apricot Cream** (`#ffd29a`) → **Sunset Coral** (`#ff8a65`) — The peach mark's fill. Reserved
  for the brand glyph; never used as a UI surface or button fill.

### Functional states (not "accents" — semantics)
- **Go Green** (`#2f9e5e` / bright `#34d399`) — Success, completion checks, the live-tree pip.
- **Signal Red** (`#E63946`) — Errors and summit/finish markers in the mountain world.

**Constraints:** one brand accent only · saturation < 80% · no purple/blue neon · no outer-glow
shadows · pick warm OR cool grays and hold it (dark chrome is cool-neutral; do not drift warm).

---

## 3. Typography Rules

- **Voice (body + UI):** **Nunito** (`400/600/700/800/900`) — **(as-built)**. Rounded, warm, and
  legible for young readers. This is the friendly heart of the brand; keep it for body, labels, nav.
- **Display (headlines, world titles):** **Cabinet Grotesk** or **Outfit** — **(recommended)** for a
  more distinctive, premium headline voice. Track-tight, weight-driven hierarchy (`800`), never
  screaming size. If staying single-family, Nunito `900` is the acceptable display fallback.
- **Numerals (XP, scores, station counts, timestamps, %):** **JetBrains Mono** — **(recommended)**.
  Peech shows a lot of numbers; tabular mono makes progress feel engineered and keeps digits from
  jittering as they tick. Pair `font-variant-numeric: tabular-nums`.
- **Body measure:** relaxed leading, max **65ch** line length, Muted Steel for secondary copy.

**Banned:** `Inter` and raw system stacks for premium surfaces · all generic serifs
(`Times`, `Georgia`, `Garamond`) — serif is banned outright in this dashboard · gradient-filled
headline text · headline sizes used as the *only* hierarchy signal.

---

## 4. The Stage (Peech's "Hero")

Peech has no marketing hero — its first impression is the **living world stage** that fills the
content card. Treat the stage with the same creative discipline a hero demands.

- **The world is the headline.** Atmosphere (water, cosmos, mountain, rails) carries the emotional
  weight; chrome stays out of its way. The title bar names the world in one quiet line — no tagline,
  no "Welcome back", no subhead clutter.
- **One invitation, clearly placed.** Exactly one element invites action at a time — the **"live"
  node/platform**, marked by a soft Apricot pulse. No competing secondary CTAs, no "Learn more".
- **Clean spatial zones.** Nodes, platforms, plants, and labels each own their space. Text never
  overlaps art or other text. Depth comes from layered parallax (foreground flora · midground path ·
  background particles), not from stacking labels on top of each other.
- **Asymmetric by default.** Paths are hand-laid S-curves and offset chains, never a centered,
  evenly-spaced row. Variance lives here.
- **No filler chrome.** Banned on every stage: "Scroll to explore", swipe hints, bouncing chevrons,
  scroll arrows. The world pulls the eye on its own.

---

## 5. Component Stylings

- **Sidebar (nav):** 230px, flush to the shell, collapses to `0` in portrait. Items are quiet rows
  with a 17px line-icon + label; the active row gets an Apricot-tinted fill
  (`color-mix` ~14–16%) and a brighter label — **(recommended:** retint the current
  `rgba(124,92,255,.16)` from Iris to Apricot**)**. A single live collection shows a small green pip.
- **Content card:** the signature surface — `18px` radius, Stage-Black fill, Hairline border, one
  diffused shadow (`0 10px 34px rgba(0,0,0,.30)`). Goes edge-to-edge (radius `0`, no border) in
  portrait. Shadows are tinted toward the background hue, never pure black drop-shadows.
- **Topbar:** 52px, Topbar-Slate, hairline underline. Holds the sidebar toggle, the world title
  (Display `800`), and the theme menu. Nothing else competes for that bar.
- **Buttons:** flat fills, generous radius, **tactile** — a `-1px` translate on `:active`. Primary =
  Apricot fill / Ink-on-accent; secondary = ghost with a hairline. **No outer glow, no neon, no
  custom cursors.**
- **Theme menu & Design panel (popovers):** Card-Graphite fill, `12–14px` radius, hairline border,
  one soft shadow, `blur(14px)` backdrop. The Design panel opens from a 44px circular FAB pinned
  bottom-right; sliders and checkboxes use the accent for their track/fill.
- **Inputs / sliders:** label above, value right-aligned in mono, helper/error below. Focus ring in
  the accent. No floating labels.
- **Loaders:** a calm ring while a world's WebGL/3D chunk decodes is acceptable; for *content* lists
  use skeletal shimmers matched to final layout — **never** a generic centered spinner for data.
- **Empty states:** a composed little scene that shows how to fill the space — never bare "No data".

---

## 6. Layout Principles

- **Shell:** sidebar + padded main holding the single floating card. Max-width containment on any
  text-heavy panel (~`1400px`); generous internal padding.
- **Container queries, not viewport math:** stages size by their card via `container-type: size` and
  `cqw`/`cqh` units, so widening the panel never zooms the world. Reuse this for any new stage —
  **(as-built and load-bearing; keep it).**
- **CSS Grid over flex math** — no `calc()` percentage hacks for structural layout.
- **Single-column collapse < 768px:** every multi-column arrangement stacks; the sidebar auto-
  collapses in portrait. Horizontal scroll on mobile is a critical failure.
- **Full-height:** use `100%`/`dvh`-based sizing for the shell — never `h-screen`/`100vh` (iOS
  Safari jump). The card fills its grid track.
- **Banned arrangements:** centered hero layouts (variance > 4) · the generic "3 equal cards in a
  row" feature grid — use a 2-column zig-zag, asymmetric grid, or horizontal scroll instead.

---

## 7. Motion & Interaction — *the product's soul*

- **Always alive.** Every stage carries perpetual ambient motion: water waves + cursor ripples,
  drifting space dust and twinkling stars, floating nodes, fireflies at night, a bobbing train. A
  static stage is a bug.
- **Spring physics, not linear.** Transitions feel weighty and premium (GSAP / spring ~
  `stiffness 100, damping 20`). Eased, never mechanical `linear`.
- **Perpetual micro-loops.** The single live node/platform pulses softly (Apricot). Active elements
  loop — float, shimmer, breathe — they don't sit dead.
- **Staggered orchestration.** Lists, nodes, and path segments reveal in a cascade with small
  per-item delays — never all at once.
- **Cursor & environment response.** The world reacts to the pointer (ripples follow, fish flee,
  reflections distort) and to progress (a celebration ripple/spark on advance; a dynamic light that
  glides to the current location to guide attention).
- **Hardware-accelerated only.** Animate `transform` and `opacity` exclusively — never `top`,
  `left`, `width`, `height`. Heavy water/galaxy fields run on **WebGL + GLSL** (via OGL), not DOM.
- **Day ↔ night is continuous.** Lighting follows the theme/clock and transitions smoothly across
  every world (morning gold → bright day → sunset → moonlit night), never a hard cut.
- **Respect the user.** `prefers-reduced-motion` and the in-app **Lite mode** settle the scene and
  drop particle counts / resolution — calm, not frozen-broken.

---

## 8. Anti-Patterns — Banned

- **No emojis in chrome.** **(recommended)** Replace the 🍑 logo glyph with a custom SVG peach mark;
  keep decorative emoji out of buttons, titles, and nav. (Playful in-world labels are content, not
  chrome.)
- No `Inter`, no raw system-font stacks for premium surfaces.
- No generic serifs anywhere in the dashboard.
- No pure black (`#000000`) — use Shell/Stage Black.
- No purple/blue "AI neon" accent, no outer-glow or neon shadows, no oversaturated accents.
- No gradient-filled headline text; no custom mouse cursors.
- No overlapping elements — clean spatial zones always.
- No centered hero/stage layouts; no "3 equal cards" feature rows.
- No static stages — perpetual ambient motion is required.
- No generic placeholder names ("John Doe", "Acme", "Nexus") or fake round metrics (`99.99%`).
- No AI copy clichés ("Elevate", "Seamless", "Unleash", "Next-Gen").
- No filler UI text: "Scroll to explore", "Swipe down", scroll arrows, bouncing chevrons.
- No broken stock-image links — use bundled SVG/WebP art or `picsum.photos`, never dead Unsplash URLs.
