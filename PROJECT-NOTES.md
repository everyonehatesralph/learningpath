# Peech — Project Notes & Handoff

_Last updated: 2026-06-11_

Gamified learning web app (**Vue 3 + Vite**, mostly JS). Dashboards picked from the
sidebar, each with a rich animated background. This file is the handoff so a fresh
chat (or future-you) has the full context.

---

## ▶ Run it
```powershell
cd D:\peechh
npm run dev      # dev server → http://localhost:5173 (5174 if started via launch.json)
npm run build    # production build → dist/
npm run preview  # serve the prebuilt bundle (instant load, no on-the-fly compile)
```

⚠️ **Run from `D:\peechh` (SSD), NOT `E:\Ralph\peechh` (external USB HDD).**
The project was moved off the HDD on 2026-06-07 — the HDD's slow random file reads
made the dev server take 20s+/hang. The old `E:\Ralph\peechh` copy is an untouched
backup (it also holds `.sixth\` with extra backups).
If the dev server still feels slow: **free RAM** (close extra browsers/apps — the
machine runs ~80% RAM) and add a **Windows Defender exclusion** for `D:\peechh`.

---

## Tech
- Vue 3 (`<script setup>`), Vite 6, GSAP, **ogl** (WebGL galaxy).
- Mostly JS. The **heaven composables are `.ts`** — they transpile via Vite/esbuild
  (there's no project-wide TypeScript/type-checking; it just strips types).
- **No git in this project** — changes are NOT version-controlled. Be careful with
  deletions (prefer moving to a backup folder).
- Design docs live in `docs/superpowers/specs/` + `docs/superpowers/plans/`.

---

## The dashboards (`App.vue` branches on `activeCollection`)

**1. Grade(4-6) → image WorldMap** (`src/components/world/WorldMap.vue`)
- Painted "PATH ADVENTURE" world (webp background, light/dark by theme).
- Growth-stage milestone plants + numbered checkpoint nodes; tap-to-transfer.
- Progress in `localStorage` key `peech.world.progress`.
- **Edit placements in `src/data/worldAnchors.js`** — coords are **% (0–100)**.

**2. Grade(7-9) → Mount Apo Expedition** (`src/components/expedition/`) ★ NEW 2026-06-11
- Tall scrollable painterly Mount Apo: **4 chapters × 5 landmark tasks**
  (start flag → cave → waterfall → campsite → finish banner; the **Philippine flag
  hoists at the summit only**). Tap the active landmark to complete it.
- Gamification: XP/levels, daily streak, 12 badges, celebrations
  (`src/composables/useExpedition.js`, storage key **`peech.expedition.v1`** —
  versioned envelope, completions/streak/badges only; XP + level derive from data).
- **Curriculum is pure data: `src/data/expedition.js`** — add a chapter object and
  the mountain grows (world generator lays out whatever the file declares).
- **Two views, one mountain:** the dashboard opens on `MountainVista.vue` — the
  whole Mount Apo in one wide painterly profile (chapter stops on its slopes,
  gold progress trail, live-sky backdrop) — then cross-dissolves into the
  immersive trail view. The 🔭 chip returns to the vista anytime.
- Architecture: `ExpeditionDashboard.vue` (modes intro → trail ⇄ overview as a
  vista/world crossfade, native scroll + GSAP settle tweens, ResizeObserver
  rebuild, IntersectionObserver pauses idle animation in offscreen chapters) ·
  `expeditionLayout.js` (seeded responsive world generator, 1 unit = 1 CSS px
  like Grade 4-6, exports the tapering mountain `profile`) · `MountainScene.vue`
  (side-view mountain body clipped to the profile so the sky shows at the
  flanks; slope facets, edge jungle, rivers + bridges, crater, night fireflies) ·
  `TrailLandmark.vue` (5 types × locked/active/completed + completion moments) ·
  HUD chips + expedition drawer + celebration layer.
- **Relighting:** 16 CSS-var tokens mixed day→night by the sky engine's
  `nightAmount` (`relight.js`); theme toggle drives it (Light=noon, Dark=night
  magic: glowing trail + fireflies, Live=real Manila cycle, golden-hour tint).
  Day palette editable in the DesignPanel (`mode="expedition"`).
- The old `RouteToSuccess.vue` (flat-vector volcano) is **retired in place** at
  `src/components/optional/RouteToSuccess.vue` — unreferenced, safe to move to the
  E:\ backup folder whenever.

**3. Grade(10-12) → cosmos galaxy** (`src/components/effects/Galaxy.vue`)
- Deep-space WebGL galaxy hero (blue-violet by default; DesignPanel `mode="cosmos"`).

**4. Tertiary → galaxy + path** (`Galaxy.vue` + `TertiaryPath.vue`)
- WebGL galaxy + Earth → Saturn journey. Planets: node 6 = Mars, node 11 = Jupiter;
  05 = blue, 10 = candy-red chapter markers. Node 15 placement verified 2026-06-11.
- **Edit placements in `src/data/tertiaryPath.js`** — coords are **% (0–100)**.

**5. Optional Design → Cartoon Heaven** (`src/components/heaven/HeavenBackground.vue`)
- Procedural sky melting sunrise → night, driven by local time (`useSkyTime.ts`),
  aurora event system (Common 80% / Rare 18% / Legendary 2%).

**6. Optional Design 2 → atmosphere layers** (`src/components/optional/AtmosphereLayers.vue`)
- Earth's-atmosphere-layers hero; anchors in `src/data/atmosphereAnchors.js`.

**7. Optional Design 3 → The Manila Railway Adventure** (`src/components/railway/`) ★ NEW 2026-06-11
- **Single-screen serpentine railway** (no scrolling, Tertiary-style): four
  stacked shelves — Historic Manila (bottom, with the Rizal Monument) → Modern
  Metro (elevated on pillars) → Natural Wonders (river + truss bridge) →
  Future Philippines (top) — the track U-turns at the screen edges; the
  nature→future turn hides in a tunnel. **4 chapters × 5 stations**; the
  student's **train** waits at the active station, departs on tap, gains a
  carriage per finished chapter (headlight at night). World rebuilds to the
  stage size (1 unit = 1 px, both axes).
- Opens on a metro-diagram **Route Map** (crossfades into the world; 🗺️ chip
  returns). Gamification mirrors the expedition: XP/levels/streak/12 badges,
  Depot panel, storage **`peech.railway.v1`**, debug hook
  `peech.railway.debug` (DEV; remove after — reapplies each reload).
- Sky + lighting follow the **player's own local time** (no fixed timezone);
  day→night palette in `railwayTheme.js` (--rw-* tokens), living world
  (clouds, birds, billboards, fireflies, neon, passing commuter train) pauses
  per-chapter offscreen via IntersectionObserver.
- Curriculum is pure data: `src/data/railway.js`.

---

## Performance (built for low-end student devices)
- **Lite mode** toggle in the theme menu (⚡ row). `src/composables/usePerformance.js`
  auto-detects a tier (low/med/high) and persists the choice (`peech.perf.lite`).
  `reduced = lite || low-tier`.
- Galaxy renders at **lower DPR (0.6×) + half density** in Lite/low-end.
- Heaven **calms to a static sky** in Lite; the Expedition drops its intro glide,
  parallax, fireflies and celebrations under Lite / `prefers-reduced-motion`.
- The Expedition **pauses idle animation in offscreen chapters**
  (IntersectionObserver band sleep) and uses **no SVG filters on large geometry**
  (Chrome clamps filter surfaces on tall maps — same lesson as the Grade 4-6 map).
- Heavy views (Galaxy, TertiaryPath, HeavenBackground, ExpeditionDashboard) are
  **lazy-loaded** (code-split) — expedition chunk ≈ 51 kB JS / 22 kB CSS, no images.
- Images are **webp** (~13 files); `worldAnchors.js` preloads the world-map art.

## Dev/QA hooks (DEV build only)
- `localStorage.setItem('peech.sky.previewHour','18')` → force the heaven phase
  (0–24). Remove the key to return to real time.
- `localStorage.setItem('peech.aurora.force','legendary')` → force an aurora.
- `localStorage.setItem('peech.expedition.debug','19')` → expedition loads with the
  first N tasks complete (19 = one tap from the summit). **Remove the key after** —
  it re-applies on every reload. Foundations smoke-check:
  `node .superpowers/smoke-expedition.mjs` (data/layout/relight/store invariants).

---

## Context / gotchas
- Removed ~36 MB of unused image sources (.png/.svg); only **.webp** remain.
- 16 orphaned **old-tree-scene** files were moved to `E:\Ralph\peechh\.sixth\_unused-code\`.
- `vite.config.js` has `optimizeDeps.include` + `server.warmup` so Vite doesn't
  re-optimize deps mid-session.
- **Long HMR sessions can ghost module state** (duplicate store instances → phantom
  UI state, watchers firing oddly). If the app behaves impossibly during dev,
  hard-reload the page before debugging — production builds are unaffected.

---

## Open TODOs
- [ ] Check the Expedition's ≤720px layout on a real phone (compact HUD chips,
      bottom-sheet drawer) — geometry is verified, the media-query styling isn't.
- [ ] Permanently delete `E:\Ralph\peechh\.sixth\_unused-code\` once confident, the
      old `E:\Ralph\peechh` project copy once D: is proven, and (optionally) move
      the retired `RouteToSuccess.vue` to the backup folder.
- [ ] Remaining perf item: **FPS watchdog** (auto-drop quality if janky) — the
      "pause animations off-screen" TODO is done for the Expedition; Galaxy/Heaven
      could adopt the same IntersectionObserver pattern.
- [ ] Optional: a **country picker** in the header for the heaven; an "aurora
      tonight ✨" toast when a real aurora fires.
- [ ] Free RAM + add the Defender exclusion for `D:\peechh` for the best dev speed.
