# Mount Apo Expedition Implementation Plan

> **For agentic workers:** executing inline in-session (user-directed fast path).
> Contracts and exact behaviors live in the approved spec:
> `docs/superpowers/specs/2026-06-11-grade7-9-mount-apo-expedition-design.md`.
> No git in this repo → "commit" steps are replaced by dev-server + console
> verification gates. No test runner → pure modules get `node` smoke-checks.

**Goal:** Replace the Grade 7-9 dashboard with the Mount Apo Expedition (spec above).

**Architecture:** Pure-data chapters → seeded responsive world generator → painterly
SVG scene re-lit by the sky engine → singleton progress store (XP/streak/badges) →
camera (intro/trail/overview) over native scroll. New code in new files; only
App.vue, DesignPanel.vue, useDesignSettings.js are modified.

**Tech stack:** Vue 3 `<script setup>`, GSAP (camera/hops only), localStorage, SVG.

---

### Task 1: Foundations (pure modules) — parallel-safe
- [ ] `src/utils/rng.js` — mulberry32 (port of Grade 4-6 pattern)
- [ ] `src/data/expedition.js` — CHAPTERS (4×5, ids per spec §3), BADGES (12, spec §7),
      ALL_TASKS, TASK_INDEX, XP_THRESHOLDS [0,100,220,360,520,700,900,1150],
      levelForXp, TOTAL_XP (=720 — assert in smoke check)
- [ ] `src/components/expedition/expeditionLayout.js` — buildWorld(width, chapters, seed)
      → { W, H, nodes, trailD, samples, nodeLens, bands, gateways, props, fireflies }
      (geometry rules spec §4; stepY clamp(120, W*0.11, 150); gaps 1.5·stepY)
- [ ] `src/components/expedition/relight.js` — NIGHT palette (16 tokens) +
      paletteVars(dayPalette, nightAmount) via existing utils/colors.js lerpColor
- [ ] `src/composables/useExpedition.js` — store per spec §5 (key peech.expedition.v1,
      versioned envelope, completeTask guard, streak day-math, badge eval, lastEvent
      bus, reset, DEV debug hook peech.expedition.debug)
- [ ] Modify `src/composables/useDesignSettings.js` — EXPEDITION_DEFAULTS (16 day
      tokens), design.expedition, resetExpedition(), loader merge
- [ ] **Gate:** `node` smoke-check — data totals, layout determinism/monotonic y/
      margins, store complete-sequence + streak transitions + badge unlocks

### Task 2: Landmarks
- [ ] `src/components/expedition/TrailLandmark.vue` — 5 types × 3 states, hover/focus
      tooltip, completion moments (bats/rainbow/campfire/pennant hoist/PH-flag hoist),
      a11y labels per spec §10, calm gating
- [ ] **Gate:** dev page renders all states (temporary harness in dashboard)

### Task 3: Scene
- [ ] `src/components/expedition/MountainScene.vue` — defs/gradients on CSS vars,
      parallax groups (#exp-far/#exp-mid), biome bands + transition strips, props,
      trail (shadow/bed/dash/done-overlay pathLength=100), gateways, landmarks,
      climber, night magic (fireflies, glow), node-local FX (+XP float, confetti)
- [ ] **Gate:** full mountain renders at 1280/768/390 widths, zero console errors

### Task 4: HUD + Drawer + Celebrations
- [ ] `src/components/expedition/ExpeditionHud.vue` — 4 glass chips (spec §8)
- [ ] `src/components/expedition/ExpeditionDrawer.vue` — sections + reset (confirm)
- [ ] `src/components/expedition/CelebrationLayer.vue` — badge toasts (queued),
      chapter banner, summit card + restart, screen confetti (calm-gated)
- [ ] **Gate:** chips reflect store; drawer opens to sections; toasts queue

### Task 5: Dashboard (camera/integration of pieces)
- [ ] `src/components/expedition/ExpeditionDashboard.vue` — modes intro→trail⇄overview,
      GSAP glide (calm cut), native scroll + rAF parallax, auto-follow after
      completion, overview chapter cards, ResizeObserver rebuild (|ΔW|≥48, 180ms),
      IntersectionObserver band sleep, keyboard map, aria-live, locked-tap toast
- [ ] **Gate:** intro plays; tap-through first chapter end-to-end with celebrations

### Task 6: App integration
- [ ] Modify `src/App.vue` — grade-7-9 branch → lazy ExpeditionDashboard +
      DesignPanel mode="expedition" (RouteToSuccess import removed, file retired in place)
- [ ] Modify `src/components/ui/DesignPanel.vue` — 'expedition' mode (16 day colors,
      title, reset)
- [ ] **Gate:** all six collections still mount; theme toggle relights mountain

### Task 7: Full verification + polish + docs
- [ ] Spec §12 checklist 1-10 in the browser (Chrome MCP), all four themes,
      Lite/reduced-motion, three viewports, keyboard run, reload persistence,
      debug hook, heap/console clean
- [ ] Visual polish pass against spec §6/§7 acceptance moments
- [ ] Multi-agent adversarial review (correctness/perf/a11y/spec-compliance) + fixes
- [ ] Update `PROJECT-NOTES.md` (spec §14)
