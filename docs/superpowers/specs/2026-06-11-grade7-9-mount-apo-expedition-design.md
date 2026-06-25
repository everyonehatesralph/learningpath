# Grade 7–9 Dashboard — Mount Apo Expedition (Design Spec)

> **Implementation addendum (2026-06-11, user-directed):** during the build the
> owner refined the vision — the first view must be a FULL mountain, and the
> climb must read as ascending a mountainside, not walking a flat trail map.
> Two changes supersede parts of §4/§6: (1) the world renders as a SIDE-VIEW
> tapering mountain (generator exports a `profile`; terrain is clipped to it,
> sky shows at the flanks, slope facets + edge jungle convey the mountainside);
> (2) the intro/overview is a dedicated wide vista (`MountainVista.vue`) of the
> whole volcano with chapter stops, cross-dissolving into the trail — replacing
> the scale-zoom camera over the literal world.

_Date: 2026-06-11 · Status: approved design, pre-implementation_
_Project: D:\peechh (Vue 3 + Vite 6, GSAP, no TypeScript checking, **no git**)_

## 1. Summary

Replace the Grade 7–9 "Route to Success" dashboard with the **Mount Apo Expedition**: a
tall, scrollable, painterly Mount Apo world where the curriculum is a mountain climb.
4 chapters × 5 landmark tasks each. Opening shows the whole mountain, then the camera
glides to the student's current landmark. Gamification: XP, levels, daily streak,
12 badges, celebrations. The mountain re-lights with the existing theme toggle
(Light / Dark / System / Live) via the Heaven sky engine.

### Locked decisions (from brainstorm)

| Decision | Choice |
|---|---|
| Staging | **B — Vertical Expedition**: tall scrollable world, camera follows |
| Opening | Whole-mountain establishing shot → glide to current landmark |
| Overview | Returnable "Expedition Map" mode via 🔭 HUD chip |
| Chapters | **4 chapters / 20 tasks**, expedition-zone names |
| Task tap | **Instant complete** + celebration (no lesson modal yet) |
| Art | **Painterly SVG** (gradients, haze, depth), re-lit day/night |
| Lighting control | Existing theme toggle; Live = real Asia/Manila cycle |
| HUD | **Floating glass chips + expedition drawer** |

### Out of scope (v1)

- Real lesson content / quiz engine (tap = complete is the handoff point)
- Backend or accounts — all state in `localStorage`
- Country picker (heaven stays `Asia/Manila` for this dashboard)
- Editing/removing other dashboards; deleting `RouteToSuccess.vue` (retired in place)

## 2. Architecture

New directory `src/components/expedition/`:

| File | Responsibility |
|---|---|
| `ExpeditionDashboard.vue` | Root. Owns camera mode state (`intro` → `trail` ⇄ `overview`), the scroll container, sky-hour wiring (`previewHour` prop, like RouteToSuccess today). Mounts scene, HUD, drawer, celebration layer. |
| `MountainScene.vue` | Renders the generated world into one `<svg>`: parallax groups (`#far`, `#mid`, scroll-native terrain), trail paths, chapter gateways, landmarks, climber, night-magic layer (fireflies, trail glow). |
| `expeditionLayout.js` | Pure function `buildWorld(width, chapters, rng)` → world geometry (see §4). No DOM. |
| `TrailLandmark.vue` | One landmark. Props: `type` (`start·cave·waterfall·camp·finish`), `state` (`locked·active·completed`), `task`. Emits `complete`. Owns per-type art + state animations + completion moment. |
| `ExpeditionHud.vue` | 4 floating chips (§8). Emits `open-drawer`, `toggle-overview`. |
| `ExpeditionDrawer.vue` | Slide-in panel: chapter list, badge collection, upcoming tasks, expedition progress bar, reset button. |
| `CelebrationLayer.vue` | Fixed overlay: XP float-ups, confetti bursts, badge toasts, chapter/summit cards. Subscribes to store events. |
| `src/data/expedition.js` | Chapters, tasks, XP, badges — pure data. Adding a chapter object grows the mountain with zero component edits. |
| `src/composables/useExpedition.js` | Singleton progress store (§5). |

**App.vue change:** the `grade-7-9` branch renders
`<HeavenBackground timezone="Asia/Manila" :preview-hour="heavenHour" />` (unchanged) +
`<ExpeditionDashboard :preview-hour="heavenHour" />` (lazy via `defineAsyncComponent`,
LoadingRing, replacing `RouteToSuccess`) + `<DesignPanel mode="expedition" />`.

**Retired in place:** `src/components/optional/RouteToSuccess.vue` stays on disk,
unreferenced (no git → no destructive moves). PROJECT-NOTES gets a cleanup note.

## 3. Data model — `src/data/expedition.js`

```js
export const CHAPTERS = [
  {
    id: 'trailhead',
    name: 'Rainforest Trailhead',
    tagline: 'Where every expedition begins',
    biome: 'rainforest',          // selects band art + prop set
    tasks: [
      { id: 'trailhead-start',     type: 'start',     name: 'Trailhead Briefing',   xp: 20 },
      { id: 'trailhead-cave',      type: 'cave',      name: 'Bat Cave Discovery',   xp: 30 },
      { id: 'trailhead-waterfall', type: 'waterfall', name: 'Mossy Falls Practice', xp: 30 },
      { id: 'trailhead-camp',      type: 'camp',      name: 'First Camp Review',    xp: 40 },
      { id: 'trailhead-finish',    type: 'finish',    name: 'Trailhead Banner',     xp: 60 },
    ],
  },
  { id: 'river',     name: 'River Crossing',    biome: 'river',     /* … */ },
  { id: 'highlands', name: 'Boulder Highlands', biome: 'highlands', /* … */ },
  { id: 'summit',    name: 'Summit Push',       biome: 'summit',    /* … */ },
]
```

- Task `id`s are globally unique strings (storage references them).
- Task order within a chapter is canonical: `start → cave → waterfall → camp → finish`.
- XP per chapter: 20+30+30+40+60 = **180**; expedition total **720**.
- `BADGES` (12) live here too — see §7.
- Biomes: `rainforest` (dense canopy, hanging vines), `river` (rapids crossing the
  trail twice, rope bridges, waterfall pools), `highlands` (boulders, scree,
  cloud-wisp band, viewpoint ledge), `summit` (volcanic rock, crater rim, steam
  vents, grass tufts; **Philippine flag at the peak**).

## 4. World generator — `expeditionLayout.js`

Same philosophy as Grade 4–6 `trailGeometry`: **1 world unit = 1 CSS pixel**, so tap
targets keep constant physical size; narrow screens get a taller world and more scroll.

`buildWorld(width, chapters, rng)` returns
`{ W, H, nodes[], trailD, chapterBands[], props[] }`.

- `W = round(width)`, clamped to `[320, 1600]`.
- Vertical rhythm per landmark: `stepY = clamp(120, W * 0.11, 150)`.
- Landmark x meanders between margins `0.18·W … 0.82·W`, alternating sides with
  seeded jitter; consecutive nodes are joined by cubic Bézier segments through a
  switchback control point → `trailD` (single path, base→summit, drawn bottom-up).
- Chapter gap: `1.5 × stepY` between chapters, marked by a **gateway** (carved wooden
  arch with the chapter name board).
- `H = topPad(≈ 0.45·viewport) + Σ spacing + bottomPad(≈ 220)` →
  ≈ 3,400px at W=1280, ≈ 2,900px at W=390 (≈ 3–4 viewport-heights everywhere).
- `chapterBands[]`: y-ranges per chapter for biome art + IntersectionObserver culling.
- `props[]`: seeded placements (trees, boulders, vines, steam vents) kept ≥ 28px off
  the trail (distance-to-samples check, as in Grade 4-6 `scenery.ts`).
- Seeded `mulberry32`-style RNG, fixed seed → identical mountain every visit.
- Rebuild: ResizeObserver on the stage; rebuild only when `|ΔW| ≥ 48px`, debounced
  180ms (Path Adventure's exact pattern). Camera restores to the current landmark.

**Rendering rule (perf):** no SVG filters on large geometry (Chrome clamps filter
surfaces on tall maps — see scenery.ts lesson). Painterly depth comes from gradients,
baked-wobble polygons, and opacity haze rects only. Small drop-shadows allowed on
landmarks/chips.

## 5. Progress store — `useExpedition.js`

Module-level singleton (pattern: `usePerformance.js`).

```js
state = {
  completed: [],                      // task ids, any order
  streak:   { count: 0, lastDay: null },  // lastDay = 'YYYY-MM-DD' local
  badges:   {},                       // { badgeId: earnedAtISO }
}
```

- Persistence: `localStorage['peech.expedition.v1']`, JSON, versioned envelope
  `{ v: 1, ...state }`; corrupt/missing → fresh state (try/catch, like state.ts).
- Derived (computed): `xp` (sum of completed task XP), `level` + `levelProgress`
  (thresholds: 0, 100, 220, 360, 520, 700, 900, 1150 — L1…L8; 720 XP total → L6 max
  in v1), `currentTask` (first incomplete in canonical order), `chapterProgress[]`,
  `expeditionPercent`.
- `completeTask(id)`: only legal for `currentTask` (linear unlock). Appends, updates
  streak (same day → no-op; yesterday → +1; gap → reset to 1), evaluates badges,
  emits `{ type:'complete', task, xpGained, newBadges[], chapterDone, summitDone }`
  on an internal event bus (a `ref` the CelebrationLayer watches).
- `reset()`: clears state (drawer button, with confirm).
- Dev/QA hook (DEV only, like `peech.sky.previewHour`):
  `localStorage['peech.expedition.debug'] = '12'` → first 12 tasks completed on load.

## 6. Camera system

Three modes in `ExpeditionDashboard`:

1. **`intro`** (on mount): world rendered at overview scale (fit-height miniature,
   centered, chapter labels beside it) for 1.1s → GSAP timeline scales/translates the
   world to 1:1 anchored on `currentTask`'s node → switches to `trail`.
   `calm` (Lite ∨ reduced-motion ∨ low tier): show overview 1.1s, then cut, no tween.
2. **`trail`** (default): native vertical scroll of the tall world. Parallax: rAF
   reads `scrollTop`, sets `translate3d` on `#far` (×0.30) and `#mid` (×0.60) groups;
   disabled when `calm`. Pointer parallax from RouteToSuccess is dropped (scroll
   parallax replaces it).
3. **`overview`**: 🔭 chip toggles back to the miniature + chapter cards
   (name, n/5, XP, lock state). Tapping a chapter glides (or cuts, when calm) to its
   first incomplete landmark. Esc / 🔭 returns.

Auto-follow: after a completion moment finishes (~900ms), tween `scrollTop` so the
next active landmark sits at ~55% viewport height (GSAP, `power2.inOut`, ≤ 1.2s;
instant when calm).

## 7. Gamification

**XP / levels** — see §3/§5. Profile chip shows `Lv n` + radial progress to next level.

**Streak** — `🔥 n` chip with "today ✓" state once any task is completed that day.

**Badges (12):**

| id | name | criterion |
|---|---|---|
| first-steps | First Steps | first task completed |
| trailhead-done | Trailhead Pioneer | chapter 1 complete |
| river-done | River Crosser | chapter 2 complete |
| highlands-done | Boulder Strider | chapter 3 complete |
| summit-done | Peak Finisher | chapter 4 complete |
| summit-conqueror | Apo Conqueror | all 20 tasks |
| halfway | Halfway Up | 10 tasks |
| streak-3 | 3-Day Trekker | streak ≥ 3 |
| streak-7 | Week Wanderer | streak ≥ 7 |
| night-owl | Night Owl | complete a task while `nightAmount > 0.6` |
| early-bird | Early Bird | complete a task at sky-hour 05:00–07:59 (the dashboard's Manila/preview hour, consistent with night-owl) |
| level-5 | Seasoned Climber | reach level 5 |

Drawer shows the grid: earned = full-color + glow + date tooltip; unearned =
silhouette + hint text. New badge → toast in CelebrationLayer (queued, one at a time).

**Completion moments** (CelebrationLayer + per-landmark animation):
"+XP" float-up at the node, 14-particle confetti burst (CSS/WAAPI, transform+opacity
only), trail segment to the next node draws itself (`stroke-dashoffset` tween),
climber hops along the segment, camera follows. Landmark-specific beats:
cave → 3 bats flutter out; waterfall → splash + 2s rainbow arc; camp → campfire
ignites, smoke wisps loop thereafter; chapter finish → **flag hoists up the pole,
then waves** (chapter flags are pennants; **only the summit flies the Philippine
flag**, hoisted on expedition completion before the "Expedition Complete" card with
Restart). When `calm`: float-up + state change only, no particles.

## 8. HUD & drawer

Chips (glass: `rgba(13,20,28,.78)` dark / `rgba(255,255,255,.82)` light-sky days,
1px white-alpha border, blur(8px), 999px radius — readable over any sky):

| Chip | Content | Tap |
|---|---|---|
| top-left | avatar emoji 🧑‍🎓 (static v1) · name "Explorer" · `Lv n` ring | opens drawer |
| top-right | `⚡ {xp} XP` · `🔥 {streak}` (+ today ✓ tick) | opens drawer (badges section) |
| bottom-left | chapter card: name, ●●●○○ n/5, next-task line ("Next: 💧 Mossy Falls · +30 XP"), motivation copy ("2 tasks to camp! ⛺") | opens drawer (chapter section) |
| bottom-right | 🔭 Overview toggle | toggles overview |

Phone (portrait, ≤ 720px): top chips shrink (icons + numbers), chapter card collapses
to a centered pill, drawer becomes a bottom sheet (swipe-down to close). Drawer
sections: Expedition progress (mountain-silhouette progress bar, %), Chapters (4 rows,
jump buttons), Badges grid, Upcoming tasks (next 3), Reset expedition (confirm).

## 9. Relighting (theme toggle integration)

- Input: `nightAmount ∈ [0,1]` + `phase` from `useSkyColors(fractionalHour)` /
  `useSkyTime({ timezone:'Asia/Manila', previewHour })` — the prop plumbing already
  exists (`heavenHour` in App.vue: Light→12, Dark→23, System→OS, Live→null/real).
- 16 palette tokens as CSS variables on the scene root, each
  `lerpColor(day[k], night[k], nightAmount)` (existing `utils/colors.js`), recomputed
  when `nightAmount` changes by ≥ 0.01:
  `skyHaze, ridgeFar, ridgeNear, forestHi, forestMid, forestLo, forestDeep, canopy,
  rockHi, rockMid, rockLo, trailBed, trailDash, water, waterFoam, glow`.
- Day palette defaults extend the current route feel (e.g. `forestMid #4F9762`,
  `rockMid #948979`, `trailDash #E9D8B8`); night counterparts are cooled/darkened
  blues (e.g. `forestMid → #27445c`, `trailDash → #9fd8ff`). Exact 16×2 table is
  finalized in implementation against contrast checks (AA for HUD text in both).
- **Night magic** (mounted only when `nightAmount > 0.6`): firefly motes (≤ 14,
  CSS-animated, off under Lite), trail-dash glow (`--glow` + soft drop-shadow on the
  dash path only), luminescent waterfall pools.
- **Golden hour** (`phase ∈ {sunset, goldenHour, sunrise}`): warm overlay rect
  (`mix-blend-mode: soft-light`, opacity ≤ 0.25) over terrain only.
- DesignPanel `mode="expedition"`: edits the **day** palette tokens + reset
  (`useDesignSettings.js` gains `EXPEDITION_DEFAULTS` + `resetExpedition()`);
  night values derive at runtime: `lerpColor(dayValue, '#16243a', 0.62)` per token
  unless a hand-tuned night override exists in the defaults table.

## 10. Accessibility

- Landmarks: `role="button"`, `tabindex` (locked: `aria-disabled="true"`, still
  focusable for discoverability), labels:
  `"Task 3 of 5 — Mossy Falls Practice, waterfall, 30 XP"` + state suffix
  ("completed" / "tap to complete" / "locked — finish earlier tasks first").
- Keyboard: ↑/↓ (and ←/→) move focus along the trail order; Enter/Space activates;
  Esc closes drawer/overview. Focus ring: 4px white outline (RouteToSuccess pattern).
- `aria-live="polite"` region announces: "+30 XP! Mossy Falls complete. 2 tasks to
  camp." and badge unlocks.
- Locked tap: wiggle + toast "Finish the earlier tasks first!" (Grade 4-6 pattern).
- `prefers-reduced-motion` ∨ Lite ∨ low tier → `calm`: no intro glide, no parallax,
  no idle animations, instant camera, minimal celebrations.
- Scroll container is a real scrollable div (native keyboard PgUp/PgDn/Home/End work).

## 11. Performance budget

- Animations: CSS/WAAPI transform+opacity only; GSAP only for camera + climber hops
  + flag hoist (≤ 3 concurrent tweens).
- Idle/ambient animations **pause when offscreen** via one IntersectionObserver over
  chapter bands (`.calm-band` class gates CSS animations) — also closes the
  PROJECT-NOTES "pause animations off-screen" TODO for this dashboard.
- DOM budget: ≤ ~900 SVG nodes total (props are merged polygons per band where
  possible); fireflies ≤ 14; confetti ≤ 14 short-lived nodes.
- No `feTurbulence`/large `feDropShadow`; wobble baked into geometry.
- Lite: parallax off, night magic off, celebrations reduced, ambient props static.
- Target: smooth scroll on 4-core / no-GPU laptop; no long tasks > 50ms after mount.

## 12. Verification (manual — no test infra)

Dev-server walkthrough checklist:

1. Fresh state: intro shows full mountain → glides to Trailhead start flag.
2. Complete all 20 tasks: each landmark's unique moment plays; trail draws; climber
   follows; chapter gateways unlock; summit hoists the Philippine flag + completion
   card; restart works.
3. Reload mid-expedition → state restored, camera at current landmark.
4. Theme menu: Light (day), Dark (night magic visible), System, Live — terrain
   palette follows; HUD text readable in all four (AA).
5. Lite mode + `prefers-reduced-motion` emulation → calm behavior everywhere.
6. Viewports: 1280×800, 768×1024, 390×844 — tap targets ≥ 40px, drawer = bottom
   sheet on phone, no horizontal scroll.
7. Keyboard-only run: focus walk, Enter completion, Esc, announcements (devtools
   accessibility tree spot-check).
8. Console: zero errors/warnings; heap stable after 5 min idle (no leaking rAF /
   observers — all cleaned in `onBeforeUnmount`).
9. `peech.expedition.debug` jump hook works in DEV build.
10. Other dashboards unaffected (Grade 4-6, 10-12, Tertiary, optional designs).

## 13. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Tall painterly SVG janks low-end scroll | No filters on big surfaces; merged polygons; IO culling; Lite fallbacks; test at 4× CPU throttle |
| Overview↔trail transform vs native scroll conflicts | Transform only the world group; scroll locked (`overflow:hidden`) during `intro`/`overview`; handoff sets `scrollTop` before removing transform |
| Streak feels punitive in a demo | Streak only ever resets forward on new completions (never shames on open); copy stays positive |
| `localStorage` schema drift later | Versioned envelope `{v:1}`; unknown versions → fresh state |
| No git → risky big edits | New code in new files/dir; App.vue edit is ~6 lines; RouteToSuccess untouched; spec + PROJECT-NOTES document the change |

## 14. PROJECT-NOTES.md updates (post-implementation)

Rewrite the Grade 7-9 section: expedition architecture, data file pointer
(`src/data/expedition.js`), storage keys (`peech.expedition.v1`), debug hook, retired
`RouteToSuccess.vue` note, and refresh the stale "three dashboards" framing.
