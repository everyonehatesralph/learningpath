<template>
  <!--
    Earth's atmosphere layers hero. ALL placement lives in
    src/data/atmosphereAnchors.js — edit bands / labels / earth / nodes there.
    A rocket (ported from the Tertiary path) launches from Earth and flies the
    numbered nodes 01→20; tap the glowing stop to advance, tap the last to reset.
  -->
  <div
    ref="stageRef"
    class="atmos"
    :class="{ 'atmos--rounded': rounded, 'atmos--portrait': portrait }"
    :style="rootStyle"
    role="img"
    aria-label="Earth's atmosphere layers"
  >
    <!-- Earth: the rocket's launch pad (tap to begin) -->
    <img
      class="atmos__earth"
      :class="{ 'is-live': rocketStop === -1 && !flying }"
      :src="EARTH_SRC"
      :style="earthStyle"
      alt="" draggable="false"
      @click="onEarthClick"
    />

    <span
      v-for="(l, i) in LABELS"
      :key="'l' + i"
      class="atmos__label"
      :style="labelStyle(i)"
    >{{ l.text }}</span>

    <!-- numbered checkpoints — the rocket's path; the current stop is tappable -->
    <div
      v-for="(nd, i) in NODES"
      :key="nd.n"
      class="atmos__node"
      :class="{ 'is-locked': isLocked(i), 'is-live': i === rocketStop && !flying }"
      :data-i="i"
      :style="nodeStyle(i)"
      @click="onNodeClick(i)"
    >
      <span v-if="!isLocked(i)" :style="{ color: atmo.nodeColor }">{{ pad(nd.n) }}</span>
      <svg v-else class="atmos__lock" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="10.5" width="14" height="9.6" rx="2.3" fill="currentColor" />
        <path d="M7.7 10.5V7.4a4.3 4.3 0 0 1 8.6 0v3.1" fill="none" stroke="currentColor" stroke-width="2.1" />
      </svg>
    </div>

    <div class="atmos__smoke" ref="smokeRef" aria-hidden="true"></div>
    <div class="atmos__rocket" ref="rocketRef" aria-hidden="true">
      <img :src="ROCKET_SRC" alt="" draggable="false" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
// All placement/colour data is editable in the anchors file (like worldAnchors.js).
import {
  BANDS, LABELS, LABEL_BOTTOM,
  GLOBE_CENTER, GLOBE_RADIUS, EARTH_SRC,
  NODES, ROCKET_SRC,
} from '../../data/atmosphereAnchors.js'
// live, user-editable colours + sizes (DesignPanel). Positions stay in the anchors.
import { design } from '../../composables/useDesignSettings.js'
const atmo = design.atmosphere

defineProps({
  /** Round the container corners (off by default — the hero usually sits flush). */
  rounded: { type: Boolean, default: false },
})

const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const pad = (n) => String(n).padStart(2, '0')

// ── Responsive: portrait (phone, <768px) reflows the SAME elements into a
// bottom-CENTRE 180° half-circle. Desktop (≥768px) is left exactly as-is. ──────
const portrait = ref(false)
let mqPortrait = null
const onPortrait = (e) => { portrait.value = e.matches }
onMounted(() => {
  // Portrait ORIENTATION (phone or tablet upright) → bottom-centre 180° layout.
  // Landscape (incl. desktop) keeps the bottom-left 90° layout. Width alone misses
  // tablets, whose portrait width (768–834) is above a phone breakpoint.
  mqPortrait = window.matchMedia('(orientation: portrait)')
  portrait.value = mqPortrait.matches
  mqPortrait.addEventListener?.('change', onPortrait)
})

const PORTRAIT_EARTH_W = 32 // earth width on portrait (cqh = % of container height)

// Portrait node positions: one arced row per band, spread across the width and
// sitting on each band's arc (hb = √(R²−dx²)). Computed once at a reference
// 390×844 → {left%, bottom%}; bands are true circles so nodes stay on them.
const PORTRAIT = (() => {
  const W = 390, H = 844, cx = W / 2
  const rows = [
    { c: 2, rPct: 14, hw: 78 }, { c: 3, rPct: 31, hw: 135 }, { c: 5, rPct: 49, hw: 150 },
    { c: 5, rPct: 69, hw: 152 }, { c: 5, rPct: 90, hw: 152 },
  ]
  const out = []
  for (const r of rows) {
    const R = (r.rPct / 100) * H
    for (let i = 0; i < r.c; i++) {
      const t = r.c === 1 ? 0.5 : i / (r.c - 1)
      const x = cx - r.hw + 2 * r.hw * t
      const hb = Math.sqrt(Math.max(0, R * R - (x - cx) ** 2))
      out.push({ left: (x / W) * 100, bottom: (hb / H) * 100 })
    }
  }
  return out // index 0..19 ↔ node 01..20 (troposphere → exosphere)
})()
// Portrait labels: alternating sides, tucked in the gap below each band's row.
const PORTRAIT_LABELS = [
  { side: 'left', bottom: 3 }, { side: 'right', bottom: 15 }, { side: 'left', bottom: 36 },
  { side: 'right', bottom: 57 }, { side: 'left', bottom: 77 },
]

// Earth: corner-locked first quadrant on desktop; bottom-centre half-globe on portrait.
const earthStyle = computed(() => {
  if (portrait.value) {
    const h = PORTRAIT_EARTH_W * 9 / 16 // img height (cqh), svg is 16:9
    return {
      width: `${PORTRAIT_EARTH_W}cqh`,
      left: '50%',
      bottom: `${(-(1 - GLOBE_CENTER.y) * h).toFixed(3)}cqh`,
      transform: 'translateX(-50%)',
    }
  }
  const W = atmo.earthSize, k = 16 / 9 // earthSize is % of the 16:9 width → height units
  return {
    width: `${(W * k).toFixed(3)}cqh`,
    left: `${(-GLOBE_CENTER.x * W * k).toFixed(3)}cqh`,
    bottom: `${(-(1 - GLOBE_CENTER.y) * W).toFixed(3)}cqh`,
  }
})

// Concentric-band gradient: bottom-left 90° (desktop) or bottom-centre 180° (portrait).
function buildGradient(radius, center) {
  const stops = []
  let prev = 0
  BANDS.forEach((b, i) => { const c = atmo.bandColors[i] || b.color; stops.push(`${c} ${prev}%`, `${c} ${b.at}%`); prev = b.at })
  stops.push(`${atmo.spaceColor} 100%`)
  return `radial-gradient(circle ${radius} at ${center}, ${stops.join(', ')})`
}
const gradient = computed(() => portrait.value
  ? buildGradient('100cqh', '50% 100%')      // bottom-centre, radius = height (semicircle)
  : buildGradient('177.778cqh', '0% 100%'))  // bottom-left, radius = 16/9·height (quarter)

const rootStyle = computed(() => ({
  background: gradient.value,
  '--node-size': portrait.value ? '7cqh' : `${(atmo.nodeSize * 16 / 9).toFixed(3)}cqh`,
}))

// Per-element styles — the SAME node/label elements just reflow between layouts.
function nodeStyle(i) {
  // Portrait: % of the (viewport-clamped) atmosphere; bottom in cqh (height-based).
  if (portrait.value) { const p = PORTRAIT[i]; return { left: `${p.left.toFixed(2)}%`, bottom: `${p.bottom.toFixed(2)}%` } }
  const nd = NODES[i]
  return { left: `${(nd.x * 16 / 9).toFixed(3)}cqh`, bottom: `${(100 - nd.y).toFixed(3)}cqh` }
}
function labelStyle(i) {
  if (portrait.value) {
    const pl = PORTRAIT_LABELS[i]
    const s = { bottom: `${pl.bottom}cqh`, color: atmo.labelColor, transform: 'none' }
    s[pl.side] = '14px'
    return s
  }
  return { left: `${(LABELS[i].x * 16 / 9).toFixed(3)}cqh`, bottom: `max(${LABEL_BOTTOM}px, 2cqh)`, color: atmo.labelColor }
}

// ── Rocket journey (ported from TertiaryPath.vue) ────────────────────────────
// rocketStop: -1 = Earth (start) · 0..LAST = at node i. Tap the live stop to fly
// to the next; tap the last node to relock everything and return to Earth.
const LAST = NODES.length - 1
const rocketStop = ref(-1)
const unlocked = ref(new Set()) // node indices the rocket has reached
const flying = ref(false)
function isLocked(i) { return !unlocked.value.has(i) }

const stageRef = ref(null)
const rocketRef = ref(null)
const smokeRef = ref(null)
let puffTimer = null
let flightDir = { x: 0, y: -1 }

function onEarthClick() { if (rocketStop.value === -1 && !flying.value) launch() }
function onNodeClick(i) {
  if (i !== rocketStop.value || flying.value) return
  if (i === LAST) resetJourney()
  else launch()
}
function resetJourney() { rocketStop.value = -1; unlocked.value = new Set() }

// smoke puffs trail behind the rocket (opposite the flight direction)
function emitPuff() {
  const rr = rocketRef.value?.getBoundingClientRect()
  const sr = stageRef.value?.getBoundingClientRect()
  if (!rr || !sr || !smokeRef.value) return
  const cx = rr.left + rr.width / 2 - flightDir.x * rr.width * 0.34
  const cy = rr.top + rr.height / 2 - flightDir.y * rr.height * 0.34
  const xPct = ((cx - sr.left) / sr.width) * 100
  const yPct = ((cy - sr.top) / sr.height) * 100
  const el = document.createElement('div')
  el.style.cssText =
    `position:absolute;left:${xPct}%;top:${yPct}%;width:3.2cqh;height:3.2cqh;border-radius:50%;` +
    `background:radial-gradient(circle,rgba(255,255,255,.95),rgba(212,222,238,.55) 58%,transparent 72%);pointer-events:none;`
  smokeRef.value.appendChild(el)
  gsap.fromTo(el,
    { xPercent: -50, yPercent: -50, scale: 0.3, opacity: 0.8 },
    { scale: 1.1 + Math.random() * 0.7, opacity: 0, x: (Math.random() - 0.5) * 18, y: 8 + Math.random() * 16, duration: 0.8 + Math.random() * 0.5, ease: 'power1.out', onComplete: () => el.remove() })
}
function startSmoke() { stopSmoke(); puffTimer = setInterval(emitPuff, 120) }
function stopSmoke() { if (puffTimer) { clearInterval(puffTimer); puffTimer = null } }

// Appear at the current stop's edge (aimed at the next) → rev ~1s → fly the gap
// → unlock the next node → fade.
function launch() {
  if (flying.value || !rocketRef.value || !stageRef.value) return
  const fromIdx = rocketStop.value
  const toIdx = fromIdx + 1
  flying.value = true

  const stage = stageRef.value.getBoundingClientRect()
  const cqh = stage.height / 100
  const rectOf = (sel) => { const el = stageRef.value.querySelector(sel); return el ? el.getBoundingClientRect() : null }
  // node centre, read from the actual rendered element → robust to the layout units
  const nodePx = (idx) => { const r = rectOf(`[data-i="${idx}"]`); return r ? { x: r.left - stage.left + r.width / 2, y: r.top - stage.top + r.height / 2 } : { x: 0, y: 0 } }
  // Earth launch point: bottom-left corner (desktop) or bottom-centre (portrait).
  const A = fromIdx === -1 ? { x: portrait.value ? stage.width / 2 : 0, y: stage.height } : nodePx(fromIdx)
  const B = nodePx(toIdx)

  let radiusA
  if (fromIdx === -1) radiusA = portrait.value
    ? GLOBE_RADIUS * (PORTRAIT_EARTH_W / 100) * stage.height // portrait earth radius (cqh-based)
    : GLOBE_RADIUS * EARTH.size * (16 / 9) * cqh             // desktop earth radius
  else { const cr = rectOf(`[data-i="${fromIdx}"]`); radiusA = cr ? cr.height / 2 : 22 }
  const dr = rectOf(`[data-i="${toIdx}"]`)
  const radiusB = dr ? dr.height / 2 : 22

  const ddx = B.x - A.x, ddy = B.y - A.y
  const dist = Math.hypot(ddx, ddy) || 1
  const ux = ddx / dist, uy = ddy / dist
  flightDir = { x: ux, y: uy }
  const gap = 4
  const start = { x: A.x + ux * (radiusA + gap), y: A.y + uy * (radiusA + gap) }
  const end = { x: B.x - ux * (radiusB + gap), y: B.y - uy * (radiusB + gap) }
  const angle = (Math.atan2(uy, ux) * 180) / Math.PI + 90

  gsap.set(rocketRef.value, {
    left: (start.x / stage.width) * 100 + '%',
    top: (start.y / stage.height) * 100 + '%',
    xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: angle, scale: 1, opacity: 0,
  })
  const dxPx = end.x - start.x, dyPx = end.y - start.y

  const advance = () => { unlocked.value = new Set(unlocked.value).add(toIdx); rocketStop.value = toIdx }
  const arrive = () => {
    stopSmoke()
    rocketRef.value?.classList.remove('is-vibrating', 'is-thrust')
    advance()
    gsap.to(rocketRef.value, { opacity: 0, scale: 0.4, duration: 0.4, ease: 'power1.in', onComplete: () => { flying.value = false } })
  }
  if (reduce) { advance(); flying.value = false; return }

  const back = Math.min(14, dist * 0.12)
  gsap.timeline({ onComplete: arrive })
    .fromTo(rocketRef.value, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(2.2)' }, 0)
    .to(rocketRef.value, { scale: 1.08, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.32) // rev
    .call(startSmoke, null, 0.38)
    .call(() => rocketRef.value?.classList.add('is-vibrating'), null, 0.38)
    .to(rocketRef.value, { x: -ux * back, y: -uy * back, duration: 0.16, ease: 'power2.in' }, 1.02) // back-thrust
    .call(() => rocketRef.value?.classList.add('is-thrust'), null, 1.18)
    .to(rocketRef.value, { x: dxPx, y: dyPx, duration: 0.66, ease: 'power3.inOut' }, 1.18) // fly
    .call(() => rocketRef.value?.classList.remove('is-thrust'), null, 1.84)
}

onBeforeUnmount(() => {
  stopSmoke()
  if (rocketRef.value) gsap.killTweensOf(rocketRef.value)
  mqPortrait?.removeEventListener?.('change', onPortrait)
})
</script>

<style scoped>
.atmos {
  position: relative;
  width: 100%;
  height: 100%;                  /* fill the panel — bands radiate from the corner */
  overflow: hidden;
  /* sized by HEIGHT via cqh (the .atmos-stage parent is the query container), so a
     wider panel just reveals more space on the right instead of zooming. */
}
.atmos--rounded { border-radius: 18px; }

/* Earth — left / bottom / width come from EARTH; it's the rocket's launch pad. */
.atmos__earth {
  position: absolute;
  height: auto;
  z-index: 1;
  user-select: none;
  pointer-events: none;
}
.atmos__earth.is-live {
  pointer-events: auto;
  cursor: pointer;
  animation: atmosEarthInvite 1.8s ease-in-out infinite;
}
@keyframes atmosEarthInvite { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.16); } }

/* Labels — left / bottom / colour come from the anchors file. */
.atmos__label {
  position: absolute;
  transform: translateX(-50%);
  z-index: 2;
  font-family: 'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', system-ui, sans-serif;
  font-stretch: condensed;
  font-weight: 700;
  font-size: clamp(13px, 1.7cqh, 48px); /* floor 13px (unchanged on normal screens), scales up on 4K */
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.85;
  white-space: nowrap;
}

/* Numbered nodes — position from NODES; size from NODE_SIZE (--node-size). */
.atmos__node {
  position: absolute;
  transform: translate(-50%, 50%); /* left + bottom anchored → centre on the point */
  box-sizing: border-box;
  width: var(--node-size);
  height: var(--node-size);
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 0.53cqh solid transparent;
  z-index: 3;
  pointer-events: none;
  transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, color 0.35s ease;
}
/* locked = dim with a lock icon; unlocks (white + number) when the rocket arrives */
.atmos__node.is-locked {
  background: rgba(120, 150, 200, 0.10);
  border-color: rgba(170, 198, 236, 0.45);
  color: rgba(196, 216, 244, 0.9);
}
.atmos__node:not(.is-locked) {
  background: #fff;
  box-shadow: 0 0.7cqh 1.8cqh rgba(0, 0, 0, 0.28);
}
.atmos__node span { font-weight: 800; font-size: calc(var(--node-size) * 0.34); letter-spacing: 0.01em; }
.atmos__lock { width: 46%; height: 46%; color: currentColor; }

/* current stop = tappable, with an inviting radar ring */
.atmos__node.is-live { pointer-events: auto; cursor: pointer; }
.atmos__node.is-live::after {
  content: '';
  position: absolute;
  inset: -16%;
  border-radius: 50%;
  border: 0.53cqh solid rgba(255, 255, 255, 0.65);
  pointer-events: none;
  animation: atmosRing 1.7s ease-out infinite;
}
@keyframes atmosRing {
  0% { transform: scale(0.9); opacity: 0.85; }
  70% { opacity: 0; }
  100% { transform: scale(1.42); opacity: 0; }
}

/* ── the rocket traveller (hidden until launch) ── */
.atmos__smoke { position: absolute; inset: 0; z-index: 4; pointer-events: none; overflow: visible; }
.atmos__rocket {
  position: absolute;
  height: 6.5cqh;
  aspect-ratio: 600 / 424;
  z-index: 5;
  opacity: 0;
  pointer-events: none;
  will-change: transform, opacity, left, top;
}
.atmos__rocket img {
  width: 100%; height: 100%; object-fit: contain; display: block;
  filter: drop-shadow(0 0.4cqh 0.9cqh rgba(0, 0, 0, 0.45));
}
.atmos__rocket.is-vibrating img { animation: atmosShake 0.09s linear infinite; }
.atmos__rocket.is-thrust img { animation: atmosThrust 0.055s linear infinite; }
@keyframes atmosShake {
  0% { transform: translate(0.2cqh, -0.14cqh); }
  25% { transform: translate(-0.18cqh, 0.18cqh); }
  50% { transform: translate(0.18cqh, 0.2cqh); }
  75% { transform: translate(-0.2cqh, -0.12cqh); }
  100% { transform: translate(0.14cqh, 0.2cqh); }
}
@keyframes atmosThrust {
  0% { transform: translate(0.46cqh, -0.34cqh); }
  20% { transform: translate(-0.42cqh, 0.42cqh); }
  40% { transform: translate(0.4cqh, 0.44cqh); }
  60% { transform: translate(-0.48cqh, -0.3cqh); }
  80% { transform: translate(0.36cqh, 0.48cqh); }
  100% { transform: translate(-0.4cqh, -0.42cqh); }
}

@media (prefers-reduced-motion: reduce) {
  .atmos__earth.is-live,
  .atmos__node.is-live::after { animation: none !important; }
}
</style>
