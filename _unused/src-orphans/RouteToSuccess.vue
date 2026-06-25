<template>
  <!--
    Mount Apo climb (Grade 7-9). A flat-vector forested volcano that sits over the
    live Philippine heaven sky (mounted behind this in App.vue). 21 checkpoints with
    cave / camp / signpost / summit-flag milestones — tap the glowing next stop to
    ascend; reach the summit, tap to restart. Palette is live-editable (Design panel)
    and progress persists. Motion is off under Lite mode / reduced-motion.
  -->
  <div ref="stageRef" class="route-stage" :class="{ calm }"
       @pointermove="onPointerMove" @pointerleave="onPointerLeave">
    <svg class="rts" :style="rootVars" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice"
         role="img" aria-label="Mount Apo — climb the trail to the summit flag.">

      <defs>
        <linearGradient id="rtsForestGlow" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.30" />
          <stop offset="0.55" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="rtsForestShade" x1="0" y1="0.15" x2="0" y2="1">
          <stop offset="0" stop-color="#082c19" stop-opacity="0" />
          <stop offset="1" stop-color="#082c19" stop-opacity="0.42" />
        </linearGradient>
        <linearGradient id="rtsRockGlow" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.42" />
          <stop offset="0.6" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="rtsRockShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2a2316" stop-opacity="0" />
          <stop offset="1" stop-color="#2a2316" stop-opacity="0.40" />
        </linearGradient>
      </defs>

      <g class="terrain" :style="terrainStyle">
      <!-- distant hazy ridges — tropical, rounded, atmospheric green-blue (no snow) -->
      <g class="ridges" :style="ridgeStyle">
        <path class="rfar" d="M-60,1000 L120,628 Q158,600 198,630 L344,724 L470,648 L566,726 L566,1000 Z" />
        <path class="rfar" d="M1066,1000 L1196,694 Q1234,666 1274,696 L1414,642 L1520,712 L1660,654 L1660,1000 Z" />
        <path class="rnear" d="M-60,1000 L128,726 L300,802 L452,734 L544,812 L544,1000 Z" />
        <path class="rnear" d="M1150,1000 L1284,766 L1442,694 L1566,784 L1660,724 L1660,1000 Z" />
      </g>

      <!-- Mount Apo. Tree-line placed mathematically at 70% of the mountain height:
           base y=1000, apex y=250 → H=750 → tree-line y = 1000 − 0.70·750 = 475.
           Below 475 = rainforest (green), above = volcanic rock (30%). -->
      <g>
        <!-- GREEN ZONE base facets -->
        <path class="fm" d="M523,477 L600,466 L672,476 L742,462 L758,700 L770,1000 L80,1000 L250,805 L415,605 Z" />
        <path class="fs" d="M742,462 L815,474 L885,466 L944,474 L1085,655 L1235,828 L1410,1000 L770,1000 L758,700 Z" />
        <path class="fl" d="M523,477 L415,605 L250,805 L372,842 L566,556 L636,492 Z" />
        <path class="fd" d="M944,474 L1085,655 L1235,828 L1410,1000 L1150,1000 L1040,718 Z" />
        <!-- forest sun + valley shading -->
        <path :d="GREEN_OUTLINE" fill="url(#rtsForestShade)" />
        <path :d="GREEN_OUTLINE" fill="url(#rtsForestGlow)" />

        <!-- ROCK ZONE base facets -->
        <path class="rm" d="M523,477 L560,430 L652,328 L742,250 L826,326 L940,470 L944,474 L885,466 L815,474 L742,462 L672,476 L600,466 Z" />
        <path class="rl" d="M523,477 L560,430 L652,328 L742,250 L742,462 L600,466 Z" />
        <path class="rs" d="M742,250 L826,326 L940,470 L944,474 L885,466 L815,474 L742,462 Z" />
        <path class="rm" d="M742,250 L742,462 L688,470 L712,330 Z" />
        <path class="rl" d="M826,326 L884,402 L832,452 L788,372 Z" />
        <!-- rock sun + shade -->
        <path :d="ROCK_OUTLINE" fill="url(#rtsRockShade)" />
        <path :d="ROCK_OUTLINE" fill="url(#rtsRockGlow)" />
        <!-- weathering cracks -->
        <g class="cracks">
          <path d="M742,300 L726,382 L740,452" />
          <path d="M802,356 L824,432" />
          <path d="M690,356 L676,430" />
        </g>

        <!-- treetop foliage along the tree-line + scattered clumps -->
        <g class="crowns">
          <template v-for="(t, i) in allCrowns" :key="i">
            <circle class="crown-base" :cx="t.x" :cy="t.y" :r="t.r" />
            <circle class="crown-hi" :cx="t.x - t.r * 0.3" :cy="t.y - t.r * 0.34" :r="t.r * 0.6" />
          </template>
        </g>
      </g>

      <!-- foreground rainforest (occludes the base) -->
      <g>
        <path class="fs" d="M-60,1000 L160,886 L370,936 L572,866 L772,930 L972,868 L1192,934 L1410,880 L1660,940 L1660,1000 Z" />
        <path class="fd" d="M-60,1000 L210,936 L470,980 L730,920 L990,980 L1250,922 L1510,980 L1660,948 L1660,1000 Z" />
      </g>
      </g><!-- /terrain -->

      <!-- trail: faint full route + bold completed portion -->
      <path class="route-base" :d="TRAIL_D" pathLength="100" />
      <path class="route-done" :d="TRAIL_D" pathLength="100" :style="{ strokeDashoffset: doneOffset }" />

      <!-- checkpoints + milestones -->
      <g v-for="(s, i) in STOPS" :key="i">
        <circle v-if="isLive(i)" class="node-pulse" :cx="s.x" :cy="s.y" :r="s.m ? 34 : 18" />

        <!-- milestone landmark -->
        <g v-if="s.m" :transform="`translate(${s.x} ${s.y})`">
          <g class="ms" :class="{ 'is-locked': i > climbIndex + 1 }" :style="{ '--d': (0.4 + i * 0.05) + 's' }"
             :role="isLive(i) ? 'button' : null" :tabindex="isLive(i) ? 0 : null" :aria-label="nodeLabel(i)"
             @click="onNodeClick(i)" @keydown.enter="onNodeClick(i)" @keydown.space.prevent="onNodeClick(i)">

            <template v-if="s.m === 'sign'">
              <rect x="-3.5" y="-46" width="7" height="48" rx="2" fill="#6E4F30" />
              <path d="M-3,-45 L30,-45 L38,-37 L30,-29 L-3,-29 Z" fill="#B0834E" stroke="#6E4F30" stroke-width="2.5" />
            </template>

            <template v-else-if="s.m === 'cave'">
              <path d="M-40,3 Q-42,-34 0,-41 Q42,-34 40,3 Z" fill="var(--rock-light)" />
              <path d="M-26,3 Q-27,-24 0,-28 Q27,-24 26,3 Z" fill="var(--rock-shadow)" />
              <path d="M-15,3 Q-15,-21 0,-21 Q15,-21 15,3 Z" fill="#211E1B" />
            </template>

            <template v-else-if="s.m === 'tent'">
              <path d="M0,-47 L31,4 L-31,4 Z" fill="#D8694A" />
              <path d="M0,-47 L31,4 L6,4 L2,-30 Z" fill="#B14E36" />
              <path d="M2,-30 L13,4 L-9,4 Z" fill="#3A2A24" />
              <line x1="0" y1="-47" x2="0" y2="-56" stroke="#6E4F30" stroke-width="3" stroke-linecap="round" />
              <path d="M0,-56 L15,-51 L0,-46 Z" fill="var(--node)" />
            </template>

            <template v-else-if="s.m === 'flag'">
              <line x1="0" y1="4" x2="0" y2="-58" stroke="#4A4036" stroke-width="4.5" stroke-linecap="round" />
              <path class="flag" d="M0,-58 L46,-45 L0,-32 Z" fill="var(--node)" />
            </template>
          </g>
        </g>

        <!-- regular checkpoint dot -->
        <circle v-else class="node" :class="{ 'is-locked': i > climbIndex + 1, 'is-live': isLive(i) }"
                :cx="s.x" :cy="s.y" :r="13" :style="{ '--d': (0.4 + i * 0.05) + 's' }"
                :role="isLive(i) ? 'button' : null" :tabindex="isLive(i) ? 0 : null" :aria-label="nodeLabel(i)"
                @click="onNodeClick(i)" @keydown.enter="onNodeClick(i)" @keydown.space.prevent="onNodeClick(i)" />
      </g>

      <!-- climber (hiker) -->
      <g class="climber" :style="climberStyle">
        <line x1="7" y1="-2" x2="14" y2="-33" stroke="#3A2E22" stroke-width="2.5" stroke-linecap="round" />
        <ellipse cx="-8" cy="-22" rx="7" ry="9.5" fill="#C24B3A" />
        <circle cx="0" cy="-34" r="6.5" fill="#262629" />
        <path d="M-5,-29 q5,-3 10,0 l2,15 l-14,0 z" fill="#262629" />
        <rect x="-5" y="-15" width="5.5" height="16" rx="2.5" fill="#262629" />
        <rect x="1.5" y="-15" width="5.5" height="16" rx="2.5" fill="#1d1d20" />
      </g>
    </svg>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { design } from '../../composables/useDesignSettings.js'
import { usePerformance } from '../../composables/usePerformance.js'
import { useSkyTime } from '../heaven/useSkyTime'
import { useSkyColors } from '../heaven/useSkyColors'

// Sync the terrain to the same sky the HeavenBackground shows (Manila + the
// theme-driven previewHour), so the mountain dims at night and brightens by day.
const props = defineProps({ previewHour: { default: null } })
const { fractionalHour, setPreviewHour } = useSkyTime({ timezone: 'Asia/Manila', previewHour: props.previewHour })
watch(() => props.previewHour, (h) => setPreviewHour(h ?? null))
const { colors } = useSkyColors(fractionalHour)
const night = computed(() => colors.value?.nightAmount ?? 0)
const terrainStyle = computed(() => ({
  filter: `brightness(${(1 - night.value * 0.52).toFixed(3)}) saturate(${(1 - night.value * 0.3).toFixed(3)})`,
  transition: 'filter 1.2s ease',
}))

// 21 stops in CLIMB order (base → summit). `m` marks a milestone landmark.
const STOPS = [
  { x: 1090, y: 950, m: 'sign' }, { x: 955, y: 930 }, { x: 835, y: 952 }, { x: 720, y: 912 },
  { x: 648, y: 866 }, { x: 582, y: 818, m: 'cave' }, { x: 660, y: 792 }, { x: 762, y: 766 },
  { x: 846, y: 734 }, { x: 882, y: 694 }, { x: 814, y: 660, m: 'tent' }, { x: 720, y: 636 },
  { x: 636, y: 606 }, { x: 586, y: 566 }, { x: 642, y: 526 }, { x: 732, y: 504, m: 'cave' },
  { x: 802, y: 470 }, { x: 816, y: 430 }, { x: 760, y: 400 }, { x: 712, y: 376 }, { x: 736, y: 344, m: 'flag' },
]
const SUMMIT = STOPS.length - 1
const TRAIL_D = 'M' + STOPS.map((s) => `${s.x},${s.y}`).join(' L')
const segLen = STOPS.slice(1).map((s, i) => Math.hypot(s.x - STOPS[i].x, s.y - STOPS[i].y))
const totalLen = segLen.reduce((a, b) => a + b, 0)
const cumLen = STOPS.map((_, i) => segLen.slice(0, i).reduce((a, b) => a + b, 0))

// outlines of the green / rock zones (for the gradient sun + shade overlays)
const GREEN_OUTLINE = 'M523,477 L600,466 L672,476 L742,462 L815,474 L885,466 L944,474 L1085,655 L1235,828 L1410,1000 L80,1000 L250,805 L415,605 Z'
const ROCK_OUTLINE = 'M523,477 L560,430 L652,328 L742,250 L826,326 L940,470 L944,474 L885,466 L815,474 L742,462 L672,476 L600,466 Z'

// cartoon foliage: crowns generated along the tree-line + a few scattered clumps
function crownsAlong(line, spacing, rBase, rJit) {
  const out = []
  for (let i = 0; i < line.length - 1; i++) {
    const [x1, y1] = line[i]; const [x2, y2] = line[i + 1]
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / spacing))
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      const r = rBase + ((i * 5 + j * 3) % 4) * rJit
      out.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + r * 0.45, r })
    }
  }
  return out
}
const TREELINE_PTS = [[523, 477], [600, 466], [672, 476], [742, 462], [815, 474], [885, 466], [944, 474]]
const SCATTER = [{ x: 330, y: 712, r: 16 }, { x: 452, y: 820, r: 18 }, { x: 896, y: 786, r: 15 }, { x: 1024, y: 852, r: 17 }, { x: 612, y: 628, r: 13 }, { x: 700, y: 552, r: 12 }]
const allCrowns = [...crownsAlong(TREELINE_PTS, 23, 13, 2.4), ...SCATTER]

// ── progress (persisted) ──
const KEY = 'peech.route.progress'
function loadProgress() {
  try { const n = parseInt(localStorage.getItem(KEY), 10); return Number.isFinite(n) && n >= 0 && n <= SUMMIT ? n : 0 } catch { return 0 }
}
const climbIndex = ref(loadProgress())
function save() { try { localStorage.setItem(KEY, String(climbIndex.value)) } catch { /* private mode */ } }

const isLive = (i) => (climbIndex.value < SUMMIT ? i === climbIndex.value + 1 : i === SUMMIT)
function nodeLabel(i) {
  if (i <= climbIndex.value) return `Checkpoint ${i + 1}, reached`
  if (isLive(i)) return i === SUMMIT ? 'Summit — tap to restart' : `Climb to checkpoint ${i + 1}`
  return `Checkpoint ${i + 1}, locked`
}
function onNodeClick(i) {
  if (climbIndex.value < SUMMIT) { if (i === climbIndex.value + 1) { climbIndex.value++; save() } }
  else if (i === SUMMIT) { climbIndex.value = 0; save() }
}

// ── motion gating ──
const { reduced } = usePerformance()
const prefersReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const calm = computed(() => reduced.value || prefersReduce)

// ── derived visuals ──
const doneOffset = computed(() => 100 - (cumLen[climbIndex.value] / totalLen) * 100)
const climberStyle = computed(() => {
  const s = STOPS[climbIndex.value]
  return {
    transform: `translate(${s.x}px, ${s.y}px)`,
    transition: calm.value ? 'none' : 'transform .7s cubic-bezier(.34,1.06,.5,1)',
  }
})
const rootVars = computed(() => {
  const r = design.route
  return {
    '--ridge-far': r.ridgeFar, '--ridge-near': r.ridgeNear,
    '--forest-light': r.forestLight, '--forest-mid': r.forestMid,
    '--forest-shadow': r.forestShadow, '--forest-deep': r.forestDeep,
    '--rock-light': r.rockLight, '--rock-mid': r.rockMid, '--rock-shadow': r.rockShadow,
    '--trail': r.trail, '--node': r.node,
  }
})

// ── ridge parallax (pointer only; off under calm) ──
const stageRef = ref(null)
const ridgeShift = ref({ x: 0, y: 0 })
const ridgeStyle = computed(() => ({ transform: `translate(${ridgeShift.value.x}px, ${ridgeShift.value.y}px)` }))
function onPointerMove(e) {
  if (calm.value || e.pointerType === 'touch' || !stageRef.value) return
  const r = stageRef.value.getBoundingClientRect()
  ridgeShift.value = { x: -((e.clientX - r.left) / r.width - 0.5) * 30, y: -((e.clientY - r.top) / r.height - 0.5) * 14 }
}
function onPointerLeave() { ridgeShift.value = { x: 0, y: 0 } }
</script>

<style scoped>
.route-stage { position: absolute; inset: 0; display: grid; place-items: center; background: transparent; }
.rts { width: 100%; height: 100%; pointer-events: none; }

.rts .rfar { fill: var(--ridge-far); }
.rts .rnear { fill: var(--ridge-near); }
.rts .fl { fill: var(--forest-light); }
.rts .fm { fill: var(--forest-mid); }
.rts .fs { fill: var(--forest-shadow); }
.rts .fd { fill: var(--forest-deep); }
.rts .rl { fill: var(--rock-light); }
.rts .rm { fill: var(--rock-mid); }
.rts .rs { fill: var(--rock-shadow); }
.rts .crowns .crown-base { fill: var(--forest-deep); }
.rts .crowns .crown-hi { fill: var(--forest-shadow); }
.rts .cracks { fill: none; stroke: #463c2d; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; opacity: .4; }

.ridges { transition: transform .3s ease-out; }

.route-base { fill: none; stroke: var(--trail); stroke-width: 6; stroke-linejoin: round; stroke-linecap: round;
  opacity: .32; stroke-dasharray: 6 9; stroke-dashoffset: 0; }
.route-done { fill: none; stroke: var(--trail); stroke-width: 7.5; stroke-linejoin: round; stroke-linecap: round;
  stroke-dasharray: 100; }
.route-stage:not(.calm) .route-done { transition: stroke-dashoffset .7s cubic-bezier(.34,1.06,.5,1); }

.node { fill: var(--node); stroke: #fff; stroke-width: 3; transform-box: fill-box; transform-origin: center;
  filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.35)); pointer-events: auto; }
.node.is-locked { fill: #f3f6f8; stroke: #6f7c89; }
.node.is-live { cursor: pointer; }
.node.is-live:focus-visible { outline: 4px solid #fff; outline-offset: 3px; border-radius: 50%; }
.node-pulse { fill: none; stroke: var(--node); stroke-width: 4; opacity: .5; transform-box: fill-box; transform-origin: center; }

.ms { pointer-events: auto; filter: drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
.ms.is-locked { filter: grayscale(.85) opacity(.6); }
.ms[role='button'] { cursor: pointer; }

.climber { filter: drop-shadow(0 2px 2px rgba(0,0,0,.4)); }

/* ── motion (only when not calm) ── */
.route-stage:not(.calm) .route-base { animation: drawTrail 1.2s ease both; }
.route-stage:not(.calm) .node { animation: pop .5s cubic-bezier(.34,1.56,.64,1) both; animation-delay: var(--d); }
.route-stage:not(.calm) .ms { animation: fadeUp .55s ease both; animation-delay: var(--d); }
.route-stage:not(.calm) .node-pulse { animation: nodePulse 1.9s ease-out infinite; }
.route-stage:not(.calm) .flag { animation: flagWave 3s ease-in-out infinite; transform-box: fill-box; transform-origin: 0% 60%; }
@keyframes drawTrail { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes pop { from { transform: scale(0); } to { transform: scale(1); } }
@keyframes fadeUp { from { opacity: 0; } to { opacity: 1; } }
@keyframes nodePulse { 0% { transform: scale(1); opacity: .55; } 100% { transform: scale(2); opacity: 0; } }
@keyframes flagWave { 0%, 100% { transform: skewY(0) scaleX(1); } 50% { transform: skewY(-3deg) scaleX(.93); } }
</style>
