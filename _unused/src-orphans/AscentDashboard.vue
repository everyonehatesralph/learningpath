<template>
  <!--
    Grade 7-9 — "The Ascent".
    A single-screen VERTICAL journey, drawn over the live HeavenBackground sky.
    A hot-air balloon rises along a serpentine route through the SAME uniform
    checkpoint nodes used across the dashboards (cream disc · brown number ·
    apricot live-pulse · lock when ahead). The balloon floats + sways at its
    current waypoint and lifts to the next on tap; the route fills warm behind it;
    the Philippine flag hoists at the summit. Day/night tints the route, flame and
    foothills; the sky behind handles the rest. Persistence-only (`peech.ascent.v1`).
    Fully responsive via the SVG viewBox (xMidYMid meet) — the climb owns the
    centre, the open sky breathes on either side.
  -->
  <div class="asc" :class="{ 'is-calm': calm }" :style="tokensStyle"
       @pointermove="onPointerMove" @pointerleave="onPointerLeave">
    <svg ref="svgRef" class="asc__svg" :viewBox="VB" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="ascNode" cx="0.38" cy="0.30" r="0.9">
          <stop offset="0" stop-color="#ffffff" /><stop offset="0.78" stop-color="#f4f1ea" /><stop offset="1" stop-color="#ece6da" />
        </radialGradient>
        <linearGradient id="ascEnv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#F6BE86" /><stop offset="0.55" stop-color="#E9915C" /><stop offset="1" stop-color="#D9774E" />
        </linearGradient>
        <linearGradient id="ascEnvB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#EBAE74" /><stop offset="1" stop-color="#C9713F" />
        </linearGradient>
        <radialGradient id="ascFlame" cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stop-color="#FFF3C4" /><stop offset="0.5" stop-color="#FFC15A" /><stop offset="1" stop-color="#F2873B" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="ascLight" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#F2A86A" stop-opacity="0.24" />
          <stop offset="0.5" stop-color="#E9915C" stop-opacity="0.08" />
          <stop offset="1" stop-color="#E9915C" stop-opacity="0" />
        </radialGradient>
        <filter id="ascSoft" x="-60%" y="-60%" width="220%" height="220%">
          <feDropShadow dx="0" dy="0.5" stdDeviation="0.7" flood-color="#0a1622" flood-opacity="0.26" />
        </filter>
        <linearGradient id="ascSpace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#070b1f" stop-opacity="0.86" />
          <stop offset="0.32" stop-color="#0c1230" stop-opacity="0.38" />
          <stop offset="0.58" stop-color="#131a3f" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- the sky darkens to the black of space as you climb toward the edge -->
      <rect x="0" y="0" width="160" height="100" class="asc-space" fill="url(#ascSpace)" />
      <g class="asc-stars">
        <circle v-for="(s, i) in STARS" :key="'st' + i" :cx="s.x" :cy="s.y" :r="s.r"
                class="asc-star" :style="{ opacity: s.o, animationDelay: s.delay + 's' }" />
      </g>

      <!-- the soft cloud deck the balloon lifts off from -->
      <g class="asc-deck">
        <ellipse v-for="(d, i) in DECK" :key="'dk' + i" :cx="d.x" :cy="d.y" :rx="d.rx" :ry="d.ry" />
      </g>

      <!-- the warm guide light, eased toward the live waypoint / cursor -->
      <circle ref="lightRef" class="asc-light" :r="LIGHT_R" :cx="0" :cy="0" fill="url(#ascLight)" />

      <!-- the route: faint planned path ahead · warm filled path behind -->
      <path :d="fullD" class="asc-route-base" />
      <path v-if="activeD" :d="activeD" class="asc-route-done" />
      <path ref="railRef" :d="fullD" fill="none" stroke="none" />
      <path ref="measRef" fill="none" stroke="none" />

      <!-- uniform checkpoint nodes (identical to the other dashboards) -->
      <g v-for="(p, i) in nodes" :key="'n' + p.n"
         class="asc-node" :class="[state(i), { milestone: p.milestone, summit: p.summit, just: i === justIndex }]"
         :transform="`translate(${p.x} ${p.y})`"
         :role="i === interactiveIndex ? 'button' : undefined" :tabindex="i === interactiveIndex ? 0 : undefined"
         :aria-label="nodeAria(i)"
         @click="onTap(i)" @keydown.enter.prevent="onTap(i)" @keydown.space.prevent="onTap(i)">
        <circle v-if="i === interactiveIndex" class="asc-pulse" :r="R + 2.2" />
        <circle v-if="p.milestone" class="asc-ring" :r="R + 1.7" />
        <circle class="asc-disc" :r="R" filter="url(#ascSoft)" />
        <text v-if="state(i) !== 'locked'" class="asc-num" :style="{ fontSize: R * 0.7 + 'px' }" dy="0.04em">{{ pad(p.n) }}</text>
        <g v-else class="asc-lock"><rect :x="-R*0.34" :y="-R*0.06" :width="R*0.68" :height="R*0.5" :rx="R*0.1" /><path :d="`M${-R*0.2} ${-R*0.06} v${-R*0.16} a${R*0.2} ${R*0.2} 0 0 1 ${R*0.4} 0 v${R*0.16}`" fill="none" /></g>
        <text v-if="p.label" class="asc-label" :x="p.labelSide * (R + 3.4)" :y="0.2" :style="{ textAnchor: p.labelSide < 0 ? 'end' : 'start' }">{{ p.label }}</text>
        <circle v-if="i === interactiveIndex" class="asc-hit" r="13" />
      </g>

      <!-- arrival ring (one-shot) -->
      <circle v-if="ring" :key="ring.key" class="asc-arrive" :cx="ring.x" :cy="ring.y" r="3" />

      <!-- the hot-air balloon (the traveller) -->
      <g ref="balloonEl" class="asc-balloon">
        <!-- basket + ropes -->
        <line x1="-3" y1="-2" x2="-2.4" y2="-9" class="asc-rope" />
        <line x1="3" y1="-2" x2="2.4" y2="-9" class="asc-rope" />
        <rect x="-3" y="-2" width="6" height="4" rx="1" class="asc-basket" />
        <line x1="-3" y1="0" x2="3" y2="0" class="asc-basket-line" />
        <!-- a small Philippine flag flying from the basket -->
        <line x1="3" y1="2" x2="3" y2="-2.6" class="asc-pennant-pole" />
        <g class="asc-pennant">
          <rect x="3" y="-2.6" width="3" height="2.1" fill="#0038A8" />
          <rect x="3" y="-1.55" width="3" height="1.05" fill="#CE1126" />
          <path d="M3 -2.6 L4.7 -1.55 L3 -0.5 Z" fill="#ffffff" />
        </g>
        <!-- envelope -->
        <path d="M0 -9.2 C -7.4 -10.2, -8.8 -17.5, -6 -21.6 C -3.4 -25.4, 3.4 -25.4, 6 -21.6 C 8.8 -17.5, 7.4 -10.2, 0 -9.2 Z" fill="url(#ascEnv)" stroke="#A85E33" stroke-width="0.3" />
        <path d="M0 -9.2 C -3.6 -10.4, -4.6 -17.8, -3 -22.4 C -1.4 -24.6, 1.4 -24.6, 3 -22.4 C 4.6 -17.8, 3.6 -10.4, 0 -9.2 Z" fill="url(#ascEnvB)" opacity="0.5" />
        <path d="M0 -9.4 C 0 -14, 0 -19, 0 -23.6" class="asc-seam" />
        <ellipse cx="0" cy="-9" rx="2.6" ry="0.9" class="asc-neck" />
        <!-- burner flame -->
        <path class="asc-flame" d="M0 -9.4 C -1.2 -10.8, -1 -12.6, 0 -14 C 1 -12.6, 1.2 -10.8, 0 -9.4 Z" />
        <ellipse class="asc-flame-glow" cx="0" cy="-10.5" rx="3.2" ry="3.6" fill="url(#ascFlame)" />
      </g>
    </svg>

    <p class="sr-only" aria-live="polite">{{ liveMsg }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import gsap from 'gsap'
import { useSkyTime } from '../heaven/useSkyTime'
import { useSkyColors } from '../heaven/useSkyColors'
import { usePerformance } from '../../composables/usePerformance.js'
import { lerpColor, clamp } from '../../utils/colors.js'
import { mulberry32 } from '../../utils/rng.js'

const props = defineProps({ previewHour: { default: null } })

// ── shared engines: same Manila clock the sky behind us uses + perf signal ───────
const { fractionalHour, setPreviewHour } = useSkyTime({ timezone: 'Asia/Manila', previewHour: props.previewHour })
watch(() => props.previewHour, (h) => setPreviewHour(h ?? null))
const { colors } = useSkyColors(fractionalHour)
const night = computed(() => colors.value?.nightAmount ?? 0)

const { reduced } = usePerformance()
const mediaReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const calm = computed(() => reduced.value || mediaReduce)

const pad = (n) => String(n).padStart(2, '0')

// ── geometry: a serpentine route rising up the centre of a wide sky ──────────────
const VBX = 0, VBY = 0, VBW = 160, VBH = 100
const VB = `${VBX} ${VBY} ${VBW} ${VBH}`
const R = 5.25            // uniform node radius — identical to the Tertiary nodes (10.5cqh)
const N = 20             // 4 altitude bands × 5 waypoints — matches every dashboard
// switchback layout: 4 rows that alternate direction and narrow toward the peak,
// so all 20 full-size nodes spread evenly (≈17.7 min clearance) and the trail
// climbs like a mountain. Nodes sit on the straights; the route U-turns between rows.
const ROWS = 4, PER = 5, X_L = 16, X_R = 144, Y_B = 89, Y_T = 24, WITHIN = 6, NARROW = 0.45
const CX = (X_L + X_R) / 2
const BAND_LABEL = { 5: 'CLOUD DECK', 10: 'OPEN BLUE', 15: 'THIN AIR', 20: 'THE EDGE' }

const nodes = (() => {
  const rowGap = (Y_B - Y_T) / (ROWS - 1)
  const out = []
  for (let g = 0; g < N; g++) {
    const r = Math.floor(g / PER), c = g % PER
    const dir = r % 2 === 0 ? 1 : -1                       // alternate row direction (switchback)
    const hw = (X_R - X_L) / 2 * (1 - NARROW * (r / (ROWS - 1)))   // rows narrow with altitude
    const fx = dir === 1 ? c / (PER - 1) : 1 - c / (PER - 1)
    const x = (CX - hw) + fx * (2 * hw)
    const y = Y_B - r * rowGap - (c / (PER - 1)) * WITHIN  // gently climbs along the row too
    out.push({
      n: g + 1, x: +x.toFixed(2), y: +y.toFixed(2),
      milestone: (g + 1) % 5 === 0, summit: g === N - 1,
      label: BAND_LABEL[g + 1] || '',
      labelSide: x >= CX ? 1 : -1,
    })
  }
  return out
})()
const summit = nodes[N - 1]

// one smooth route through the waypoints (Catmull-Rom → cubic Bézier)
const segs = (() => {
  const out = []
  for (let i = 0; i < nodes.length - 1; i++) {
    const p0 = nodes[i - 1] || nodes[i], p1 = nodes[i], p2 = nodes[i + 1], p3 = nodes[i + 2] || nodes[i + 1]
    const t = 1 / 6
    out.push({
      c1x: +(p1.x + (p2.x - p0.x) * t).toFixed(2), c1y: +(p1.y + (p2.y - p0.y) * t).toFixed(2),
      c2x: +(p2.x - (p3.x - p1.x) * t).toFixed(2), c2y: +(p2.y - (p3.y - p1.y) * t).toFixed(2),
      ex: p2.x, ey: p2.y,
    })
  }
  return out
})()
const pathFrom = (k) => {
  let d = `M ${nodes[0].x} ${nodes[0].y}`
  for (let i = 0; i < k; i++) { const s = segs[i]; d += ` C ${s.c1x} ${s.c1y}, ${s.c2x} ${s.c2y}, ${s.ex} ${s.ey}` }
  return d
}
const fullD = pathFrom(segs.length)

// a soft cloud deck the balloon lifts off from + drifting wisps + stars toward space
const DECK = [
  { x: 18, y: 100, rx: 24, ry: 5.5 }, { x: 56, y: 101, rx: 30, ry: 6 },
  { x: 96, y: 100, rx: 26, ry: 5.5 }, { x: 134, y: 101, rx: 30, ry: 6 }, { x: 156, y: 100, rx: 22, ry: 5 },
]
// stars thicken toward the edge of space (seeded → stable across sessions)
const STARS = (() => {
  const rng = mulberry32(20260710)
  const out = []
  for (let i = 0; i < 32; i++) {
    const y = rng() * 56
    out.push({
      x: +(rng() * 160).toFixed(1), y: +y.toFixed(1),
      r: +(0.3 + rng() * 0.55).toFixed(2),
      o: +((1 - y / 56) * 0.8 + 0.06).toFixed(2),
      delay: +(rng() * 4).toFixed(1),
    })
  }
  return out
})()

// ── progress + persistence (persistence only — no HUD/XP/badges) ─────────────────
const KEY = 'peech.ascent.v1'
function loadProgress() {
  try {
    if (import.meta.env.DEV) {
      const dbg = localStorage.getItem('peech.ascent.debug')
      if (dbg != null && dbg.trim() !== '' && Number.isFinite(Number(dbg))) return clamp(Math.round(Number(dbg)), 0, N)
    }
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (raw && raw.v === 1 && Number.isInteger(raw.progress)) return clamp(raw.progress, 0, N)
  } catch { /* corrupt / private mode → fresh */ }
  return 0
}
const progress = ref(loadProgress())
let saveT = null
function persist() {
  clearTimeout(saveT)
  saveT = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, progress: progress.value, savedAt: Date.now() })) } catch { /* quota */ }
  }, 400)
}

// progress ∈ [0, N]; < N → that waypoint is live; === N → summit reached (tap to descend again)
const interactiveIndex = computed(() => (progress.value < N ? progress.value : N - 1))
const activeD = computed(() => (progress.value > 0 ? pathFrom(Math.min(progress.value, segs.length)) : ''))

function state(i) {
  if (progress.value >= N) return i === N - 1 ? 'live' : 'done'
  return i < progress.value ? 'done' : i === progress.value ? 'live' : 'locked'
}
function nodeAria(i) {
  const name = nodes[i].label ? nodes[i].label.toLowerCase() : `waypoint ${nodes[i].n}`
  if (i === interactiveIndex.value) return progress.value >= N ? `Summit reached, ${name}, climb again` : `Current waypoint ${nodes[i].n}, tap to rise`
  return `Waypoint ${nodes[i].n}, ${state(i) === 'done' ? 'cleared' : 'locked'}`
}

// ── animation state ──────────────────────────────────────────────────────────────
const svgRef = ref(null)
const railRef = ref(null)
const measRef = ref(null)
const lightRef = ref(null)
const balloonEl = ref(null)

const LIGHT_R = 22
const BALLOON_SCALE = 0.72   // overall balloon size relative to the map (tune to taste)
let mainLen = 0
const nodeLen = []
const H = { d: 0 }         // balloon arc-length position along the route
let mode = 'idle'          // 'idle' | 'rising'
let busy = false
let raf = 0, last = 0, bobT = 0, prevX = 0
let curX = 0, curY = 0, leanUntil = 0, lx = 0, ly = 0

const justIndex = ref(-1)
const ring = ref(null)
let ringKey = 0
const liveMsg = ref('')

function liveLen() { return nodeLen[interactiveIndex.value] ?? mainLen }

// place the balloon at its waypoint on the route, with an idle float (bob) and a
// sway that leans into its horizontal drift while rising
function placeBalloon() {
  const el = balloonEl.value, rail = railRef.value
  if (!el || !rail) return
  const p = rail.getPointAtLength(clamp(H.d, 0, mainLen))
  const bob = calm.value ? 0 : Math.sin(bobT) * 1.0
  const driftX = p.x - prevX; prevX = p.x
  const sway = calm.value ? 0 : clamp(driftX * 4, -4, 4) + Math.sin(bobT * 0.55) * 1.0
  el.setAttribute('transform', `translate(${p.x.toFixed(2)} ${(p.y + bob).toFixed(2)}) rotate(${sway.toFixed(1)}) scale(${BALLOON_SCALE})`)
}

function placeLight(now) {
  const base = nodes[interactiveIndex.value] || summit
  let tx = base.x, ty = base.y - 3
  if (!calm.value && now < leanUntil) { tx += (curX - tx) * 0.35; ty += (curY - ty) * 0.35 }
  if (calm.value) { lx = tx; ly = ty } else { lx += (tx - lx) * 0.06; ly += (ty - ly) * 0.06 }
  lightRef.value?.setAttribute('cx', lx.toFixed(2))
  lightRef.value?.setAttribute('cy', ly.toFixed(2))
}

function frame(now) {
  raf = requestAnimationFrame(frame)
  const dt = Math.min(0.05, (now - last) / 1000); last = now
  bobT += dt * 1.7
  if (mode === 'idle') H.d = liveLen()
  placeBalloon()
  placeLight(now)
}
function staticPlace() { H.d = liveLen(); placeBalloon(); placeLight(performance.now()) }
function startLoop() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame) }

// ── interaction: rise to the next waypoint / restart from the summit ─────────────
function onTap(i) {
  if (busy) return
  if (progress.value < N) { if (i === progress.value) rise(progress.value + 1) }
  else { if (i === N - 1) restart() }
}

function rise(next) {
  busy = true
  const target = nodeLen[Math.min(next, N - 1)] ?? H.d
  if (calm.value) { H.d = target; afterArrive(next); busy = false; nextTick(staticPlace); return }
  mode = 'rising'
  balloonEl.value?.classList.add('firing')
  const dur = clamp(0.7 + Math.abs(target - H.d) / 90, 0.7, 1.3)
  gsap.killTweensOf(H)
  gsap.timeline({ onComplete: () => { mode = 'idle'; busy = false; balloonEl.value?.classList.remove('firing'); afterArrive(next) } })
    .to(H, { d: Math.max(0, H.d - 1.4), duration: 0.14, ease: 'power2.in' })   // gather lift (dip)
    .to(H, { d: target, duration: dur, ease: 'power2.out' })                   // rise + settle
}

function afterArrive(idx) {
  progress.value = idx
  persist()
  const ni = Math.min(idx, N - 1)
  fireRing(nodes[ni])
  justIndex.value = ni
  setTimeout(() => { if (justIndex.value === ni) justIndex.value = -1 }, 540)
  if (idx >= N) liveMsg.value = 'Summit reached. The flag is flying. Tap the summit to climb again.'
  else liveMsg.value = `Rose to waypoint ${nodes[idx].n} of ${N}.${nodes[idx].label ? ' ' + nodes[idx].label + ' cleared.' : ''}`
}

function restart() {
  busy = true
  gsap.killTweensOf(H)
  progress.value = 0
  persist()
  liveMsg.value = 'Back at the foothills. Ready to climb again.'
  H.d = liveLen(); mode = 'idle'; busy = false
  if (calm.value) nextTick(staticPlace)
}

function fireRing(p) {
  const k = ++ringKey
  ring.value = { x: p.x, y: p.y, key: k }
  setTimeout(() => { if (ring.value && ring.value.key === k) ring.value = null }, 820)
}

// cursor → viewBox coords (for the guide light)
function onPointerMove(e) {
  const svg = svgRef.value
  if (!svg || calm.value) return
  try {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY
    const m = svg.getScreenCTM(); if (!m) return
    const loc = pt.matrixTransform(m.inverse())
    curX = loc.x; curY = loc.y; leanUntil = performance.now() + 1200
  } catch { /* ignore */ }
}
function onPointerLeave() { leanUntil = 0 }

// ── day/night tokens (route glow, flame, foothills — sky behind does the rest) ───
const tokensStyle = computed(() => {
  const t = clamp(night.value, 0, 1)
  return {
    '--asc-night': t.toFixed(3),
    '--asc-route': lerpColor('#5a6e8c', '#7d92b4', t),
  }
})

// ── lifecycle ─────────────────────────────────────────────────────────────────────
onMounted(() => {
  const rail = railRef.value, meas = measRef.value
  if (!rail) return
  mainLen = rail.getTotalLength()
  for (let i = 0; i < N; i++) {
    if (meas) { meas.setAttribute('d', pathFrom(i)); nodeLen[i] = meas.getTotalLength() }
    else nodeLen[i] = (mainLen * i) / (N - 1)
  }
  nodeLen[N - 1] = mainLen
  H.d = liveLen(); prevX = nodes[interactiveIndex.value].x
  lx = nodes[interactiveIndex.value].x; ly = nodes[interactiveIndex.value].y
  if (calm.value) staticPlace(); else startLoop()
})

watch(calm, (c) => { if (c) { cancelAnimationFrame(raf); raf = 0; nextTick(staticPlace) } else startLoop() })

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(saveT)
  gsap.killTweensOf(H)
})
</script>

<style scoped>
.asc { position: absolute; inset: 0; overflow: hidden; }
.asc__svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }

/* sky → space gradient + stars toward the edge + the launch cloud deck */
.asc-space { pointer-events: none; }
.asc-star { fill: #eaf0ff; transform-box: fill-box; transform-origin: center; animation: ascTwinkle 3.8s ease-in-out infinite; }
@keyframes ascTwinkle { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.45); } }
.asc-deck ellipse { fill: #ffffff; opacity: calc(0.16 + (1 - var(--asc-night, 0)) * 0.14); }

/* drifting foreground clouds */

/* warm guide light */
.asc-light { pointer-events: none; }

/* the route */
.asc-route-base { fill: none; stroke: var(--asc-route, #6a7e9c); stroke-width: 1.1; stroke-linecap: round; stroke-dasharray: 1.4 3.4; opacity: 0.62; }
.asc-route-done { fill: none; stroke: #E9915C; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; opacity: 0.92; }

/* uniform checkpoint nodes — identical look across every dashboard */
.asc-node { cursor: default; }
.asc-node.live { cursor: pointer; }
.asc-disc { fill: url(#ascNode); stroke: #ffffff; stroke-width: 0.7; transition: fill .35s ease, stroke .35s ease; }
.asc-num { fill: #7a6450; font-weight: 800; text-anchor: middle; dominant-baseline: central;
  font-family: 'Nunito', system-ui, sans-serif; letter-spacing: 0.01em; font-variant-numeric: tabular-nums; }
.asc-lock { fill: #8d7d68; stroke: #8d7d68; stroke-width: 0.4; }
.asc-node.locked { opacity: 0.45; }
.asc-node.locked .asc-disc { fill: rgba(255, 255, 255, 0.4); stroke: rgba(255, 255, 255, 0.5); }
.asc-ring { fill: none; stroke: rgba(255, 255, 255, 0.55); stroke-width: 0.9; }
.asc-node.locked .asc-ring { stroke: rgba(190, 210, 240, 0.34); }
.asc-node.summit .asc-ring { stroke-width: 1.2; }
.asc-label { fill: #d7e2f0; font-size: 3px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.14em;
  font-family: 'Nunito', system-ui, sans-serif; dominant-baseline: middle;
  paint-order: stroke; stroke: rgba(10, 20, 34, 0.4); stroke-width: 0.7; }
.asc-node.summit .asc-label { fill: #F2C089; }

/* live invitation pulse + tap target + arrival */
.asc-pulse { fill: none; stroke: #E9915C; stroke-width: 0.8; transform-box: fill-box; transform-origin: center; animation: ascPulse 1.9s ease-out infinite; }
@keyframes ascPulse { 0% { opacity: 0.85; transform: scale(0.7); } 100% { opacity: 0; transform: scale(1.55); } }
.asc-hit { fill: transparent; pointer-events: all; cursor: pointer; }
.asc-node:focus, .asc-node:focus-visible { outline: none; }
.asc-node:focus-visible .asc-hit { fill: rgba(233, 145, 92, 0.1); stroke: #E9915C; stroke-width: 1; }
.asc-arrive { fill: none; stroke: #E9915C; stroke-width: 0.9; transform-box: fill-box; transform-origin: center; animation: ascArrive 0.82s cubic-bezier(0.23,1,0.32,1) forwards; }
@keyframes ascArrive { 0% { opacity: 0.9; transform: scale(0.6); } 100% { opacity: 0; transform: scale(3.4); } }
.asc-node.just .asc-disc { animation: ascPop 0.52s cubic-bezier(0.23,1,0.32,1); transform-box: fill-box; transform-origin: center; }
@keyframes ascPop { 0% { transform: scale(1); } 40% { transform: scale(1.16); } 100% { transform: scale(1); } }

/* the balloon's little Philippine flag */
.asc-pennant-pole { stroke: #cdd6e4; stroke-width: 0.35; stroke-linecap: round; }
.asc-pennant { transform-box: fill-box; transform-origin: left center; animation: ascWave 3.2s ease-in-out infinite; }
@keyframes ascWave { 0%, 100% { transform: skewX(0deg) scaleX(1); } 50% { transform: skewX(7deg) scaleX(0.96); } }

/* the hot-air balloon */
.asc-balloon { filter: drop-shadow(0 1px 1.4px rgba(0,0,0,0.35)); }
.asc-rope { stroke: #6b5640; stroke-width: 0.35; }
.asc-basket { fill: #7a5a36; stroke: #5d4528; stroke-width: 0.3; }
.asc-basket-line { stroke: #5d4528; stroke-width: 0.25; opacity: 0.6; }
.asc-neck { fill: #8a5a33; }
.asc-seam { fill: none; stroke: #b9683f; stroke-width: 0.35; opacity: 0.6; }
.asc-flame { fill: #FFD36A; transform-box: fill-box; transform-origin: bottom center; animation: ascFlicker 0.5s ease-in-out infinite alternate; }
.asc-flame-glow { opacity: calc(0.25 + var(--asc-night, 0) * 0.5); transform-box: fill-box; transform-origin: center; animation: ascFlicker 0.5s ease-in-out infinite alternate; }
@keyframes ascFlicker { from { transform: scaleY(0.85) scaleX(1.05); } to { transform: scaleY(1.12) scaleX(0.94); } }
.asc-balloon.firing .asc-flame { fill: #FFE08A; transform: scaleY(1.5); }
.asc-balloon.firing .asc-flame-glow { opacity: calc(0.55 + var(--asc-night, 0) * 0.4); }

.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }

/* Lite / reduced-motion: park a clean pose, kill the CSS loops (rAF is stopped) */
.asc.is-calm .asc-pulse, .asc.is-calm .asc-flame, .asc.is-calm .asc-flame-glow, .asc.is-calm .asc-star, .asc.is-calm .asc-pennant { animation: none; }
@media (prefers-reduced-motion: reduce) {
  .asc-pulse, .asc-flame, .asc-flame-glow, .asc-arrive, .asc-node.just .asc-disc, .asc-star, .asc-pennant { animation: none; }
}
</style>
