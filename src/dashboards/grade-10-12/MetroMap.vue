<template>
  <!--
    Grade 10-12 — "The Living Line".
    A bright, modern transit map — its OWN identity, distinct from OD2's realistic
    railway. The rail is its own traced line (RAIL waypoints in metroAnchors) that
    weaves AROUND the stations, drawn as ONE clean Apricot line.
    Your imported train.svg sprite AUTO-JOURNEYS the line end-to-end — gliding stop
    to stop, pausing briefly, then looping. The NOSE leads the direction of travel —
    the train rotates to the rail and mirrors on leftward runs so it always faces forward
    and stays upright. Fills the screen width (xMidYMid slice); the rail runs off both edges.
  -->
  <div class="metro" :class="{ 'is-calm': calm }" :style="tokensStyle">
    <svg class="metro__svg" :viewBox="VB" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="mNode" cx="0.38" cy="0.30" r="0.9">
          <stop offset="0" stop-color="#ffffff" /><stop offset="0.78" stop-color="#f7f9fc" /><stop offset="1" stop-color="#e9eef5" />
        </radialGradient>
        <radialGradient id="od2Light" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#F2A86A" stop-opacity="0.22" />
          <stop offset="0.5" stop-color="#E9915C" stop-opacity="0.06" />
          <stop offset="1" stop-color="#E9915C" stop-opacity="0" />
        </radialGradient>
        <filter id="mSoft" x="-60%" y="-60%" width="220%" height="220%">
          <feDropShadow dx="0" dy="0.5" stdDeviation="0.7" flood-color="#1c3650" flood-opacity="0.38" />
        </filter>
      </defs>

      <!-- warm focal pool that follows the train -->
      <circle ref="lightRef" class="m-light" :r="LIGHT_R" :cx="0" :cy="0" fill="url(#od2Light)" />

      <!-- "The Living Line" — a clean Apricot transit line (its OWN identity, distinct
           from OD2's realistic steel railway) + a white "traveled" core behind the train. -->
      <path ref="railRef" :d="fullD" class="tk-line" />
      <path ref="doneRef" :d="fullD" class="tk-done" stroke-dasharray="0 99999" />

      <!-- stations -->
      <g v-for="p in pts" :key="'n' + p.n" class="m-node" :transform="`translate(${p.x} ${p.y})`">
        <circle class="m-disc" :r="p.r" filter="url(#mSoft)" />
        <text class="m-num" :style="{ fontSize: p.r * 0.7 + 'px' }" dy="0.04em">{{ pad(p.n) }}</text>
      </g>

      <!-- arrival ring (one-shot when the train pulls in) -->
      <circle v-if="ring" :key="ring.key" class="m-arrive" :cx="ring.x" :cy="ring.y" r="3" />

      <!-- the train sprite — your imported train.svg; fixed upright orientation, position only -->
      <g ref="trainRef" class="m-train">
        <image :href="trainUrl" :width="TRAIN_W" :height="TRAIN_H"
               :x="-TRAIN_W / 2" :y="-TRAIN_H * TRAIN_FOOT" preserveAspectRatio="xMidYMid meet" />
      </g>
    </svg>

    <p class="sr-only" aria-live="polite">{{ liveMsg }}</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import gsap from 'gsap'
import { NODES, RAIL } from './metroAnchors.js'
import { useSkyTime } from '../../shared/heaven/useSkyTime'
import { useSkyColors } from '../../shared/heaven/useSkyColors'
import { usePerformance } from '../../shared/composables/usePerformance.js'
import { lerpColor, clamp } from '../../shared/utils/colors.js'
import trainUrl from '../../assets/images/train.webp'

const props = defineProps({ previewHour: { default: null } })

// shared engines: timezone day/night + low-end performance signal
const { fractionalHour, setPreviewHour } = useSkyTime({ previewHour: props.previewHour })
watch(() => props.previewHour, (h) => setPreviewHour(h ?? null))
const { colors } = useSkyColors(fractionalHour)
const night = computed(() => colors.value?.nightAmount ?? 0)

const { reduced } = usePerformance()
const mediaReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const calm = computed(() => reduced.value || mediaReduce)

const pad = (n) => String(n).padStart(2, '0')

// ── stations: keep their anchor coordinates (x on the same 16/9 scale) ────────────
const pts = NODES.map((nd) => ({ n: nd.n, x: +(nd.x * 16 / 9).toFixed(2), y: +nd.y.toFixed(2), r: 6.3 }))
const STOPS = pts.length

// viewBox = the 16/9 field with margins so the offset rail + train never clip
const VBX = -10, VBY = -16, VBW = 177.78 + 30, VBH = 100 + 24
const VB = `${VBX} ${VBY} ${VBW} ${VBH}`

// ── the RAIL: its own traced line (RAIL waypoints), independent of the stations ────
const railPts = RAIL.map((p) => ({ x: +(p.x * 16 / 9).toFixed(2), y: +p.y.toFixed(2) }))
const segs = (() => {
  const out = []
  for (let i = 0; i < railPts.length - 1; i++) {
    const p0 = railPts[i - 1] || railPts[i], p1 = railPts[i], p2 = railPts[i + 1], p3 = railPts[i + 2] || railPts[i + 1]
    const t = 1 / 10   // tighter curves — prevents rail from crossing over itself at sharp turns
    out.push({
      c1x: +(p1.x + (p2.x - p0.x) * t).toFixed(2), c1y: +(p1.y + (p2.y - p0.y) * t).toFixed(2),
      c2x: +(p2.x - (p3.x - p1.x) * t).toFixed(2), c2y: +(p2.y - (p3.y - p1.y) * t).toFixed(2),
      ex: p2.x, ey: p2.y,
    })
  }
  return out
})()
let fullD = `M ${railPts[0].x} ${railPts[0].y}`
for (const s of segs) fullD += ` C ${s.c1x} ${s.c1y}, ${s.c2x} ${s.c2y}, ${s.ex} ${s.ey}`

// ── refs + motion state ───────────────────────────────────────────────────────────
const railRef = ref(null)
const lightRef = ref(null)
const trainRef = ref(null)
const doneRef = ref(null)

const LIGHT_R = 24
const TRAIN_W = 17          // on-map width of the train sprite (≈ one node wide, like the mock)
const TRAIN_H = TRAIN_W * 810 / 1440   // preserve train.svg aspect (1440×810 canvas)
const TRAIN_FOOT = 0.985    // wheels sit this fraction down the sprite → put them on the rail

let mainLen = 0
const nodeLen = []          // arc-length where the train pulls up for each station
const H = { d: 0 }          // the train's arc-length position
const tOp = { v: 1 }        // train opacity (faded only across the loop wrap)
let raf = 0, last = 0
let lx = 0, ly = 0          // eased light position

// auto-cruise: the train glides toward the next stop, pauses, repeats, then loops
const CRUISE_SPEED = 30     // viewBox units / second — a heavy, real-train pace
const CRUISE_PAUSE = 1100   // ms dwelling at each station, like a real service stop
let cruiseIdx = 0           // the stop the train is heading to / resting at
let pauseUntil = 0
let wrapping = false

const ring = ref(null)
let ringKey = 0
const liveMsg = ref('')

function fireRing(p) {
  const k = ++ringKey
  ring.value = { x: p.x, y: p.y, key: k }
  setTimeout(() => { if (ring.value && ring.value.key === k) ring.value = null }, 820)
}

// the train rides between stations only — stays ON-SCREEN (stops 01…20), never the
// off-screen lead-in/out (those keep the rail running edge-to-edge, decoratively).
function cruiseTarget() { return nodeLen[Math.min(cruiseIdx, STOPS - 1)] ?? mainLen }

function arriveCruise(now) {
  const i = Math.min(cruiseIdx, STOPS - 1)
  fireRing(pts[i])
  liveMsg.value = `Now at stop ${i + 1} of ${STOPS}`
  if (cruiseIdx >= STOPS - 1) {
    // arrived at the LAST station → hold, then fade-wrap back to the first
    wrapping = true
    gsap.killTweensOf(tOp)
    gsap.to(tOp, { v: 0, duration: 0.45, delay: CRUISE_PAUSE / 1000, onComplete: () => {
      H.d = nodeLen[0] ?? 0; cruiseIdx = 1; placeMain()
      gsap.to(tOp, { v: 1, duration: 0.5, onComplete: () => { wrapping = false } })
      pauseUntil = performance.now() + 150
    } })
    return
  }
  pauseUntil = now + CRUISE_PAUSE
  cruiseIdx += 1
}

function cruise(now, dt) {
  if (wrapping || now < pauseUntil) return
  const target = cruiseTarget()
  const dist = target - H.d
  if (Math.abs(dist) < 0.4) { H.d = target; arriveCruise(now); return }
  // heavy real-train inertia: pull away slowly, reach line speed, brake gradually into
  // the stop — slowest at both ends (the ease zone is long, like a loaded train).
  const fromLen = cruiseIdx > 0 ? (nodeLen[cruiseIdx - 1] ?? 0) : 0
  const f = Math.min(clamp((H.d - fromLen) / 18, 0.14, 1), clamp(Math.abs(dist) / 18, 0.14, 1))
  H.d += Math.sign(dist) * Math.min(CRUISE_SPEED * f * dt, Math.abs(dist))
}

const WHEELBASE = 9         // front→back wheel span (the tangent baseline)
// place the train at arc-length d — the NOSE leads the direction of travel: rotate to the
// rail tangent (measured over the wheelbase), and mirror on leftward runs so the nose
// points the new way while the train stays upright instead of rolling onto its roof.
function placeOne(pathEl, len, d, el) {
  if (!pathEl || !el) return
  const dd = clamp(d, 0, len)
  const p = pathEl.getPointAtLength(dd)
  const a = pathEl.getPointAtLength(clamp(dd + WHEELBASE / 2, 0, len))
  const b = pathEl.getPointAtLength(clamp(dd - WHEELBASE / 2, 0, len))
  let ang = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI   // travel/tangent direction
  const flip = Math.abs(ang) > 90                              // the line is heading leftward
  if (flip) ang -= 180 * Math.sign(ang || 1)                   // fold upright; mirror (below)
  el.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${ang.toFixed(2)})${flip ? ' scale(-1 1)' : ''}`)
}
function placeMain() {
  placeOne(railRef.value, mainLen, H.d, trainRef.value)
  trainRef.value?.setAttribute('opacity', tOp.v.toFixed(3))
  doneRef.value?.setAttribute('stroke-dasharray', `${Math.max(0, H.d).toFixed(1)} 99999`)   // gold trail behind the train
}
function placeLight() {
  if (!railRef.value) return
  const p = railRef.value.getPointAtLength(clamp(H.d, 0, mainLen))
  if (calm.value) { lx = p.x; ly = p.y } else { lx += (p.x - lx) * 0.08; ly += (p.y - ly) * 0.08 }
  lightRef.value?.setAttribute('cx', lx.toFixed(2))
  lightRef.value?.setAttribute('cy', ly.toFixed(2))
}

function frame(now) {
  raf = requestAnimationFrame(frame)
  const dt = Math.min(0.05, (now - last) / 1000); last = now
  if (!calm.value) cruise(now, dt)
  placeMain()
  placeLight()
}
function startLoop() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame) }
function staticPlace() { H.d = nodeLen[0] ?? 0; placeMain(); placeLight() }

// ── day/night tokens (sky tint only) ──────────────────────────────────────────────
const DAY = ['#86d6f1', '#5cc2e8', '#41b0d9']      // bright daytime sky (matches the reference)
const NIGHT = ['#2d567a', '#1f4264', '#15314c']    // dusk-blue at night
const tokensStyle = computed(() => {
  const t = clamp(night.value, 0, 1)
  return {
    '--od2-bg0': lerpColor(DAY[0], NIGHT[0], t),
    '--od2-bg1': lerpColor(DAY[1], NIGHT[1], t),
    '--od2-bg2': lerpColor(DAY[2], NIGHT[2], t),
    '--od2-vig': (0.05 + t * 0.2).toFixed(3),
  }
})

// ── lifecycle ─────────────────────────────────────────────────────────────────────
onMounted(() => {
  const rail = railRef.value
  if (!rail) return
  mainLen = rail.getTotalLength()
  // each station's STOP = the nearest point on the rail to that node (the train
  // pulls up beside it). Sample the rail once, then march forward node by node.
  const SAMP = 260
  const rs = []
  for (let i = 0; i <= SAMP; i++) { const l = (mainLen * i) / SAMP; const p = rail.getPointAtLength(l); rs.push({ l, x: p.x, y: p.y }) }
  let prevLen = 0
  for (let i = 0; i < STOPS; i++) {
    let best = Infinity, bl = prevLen
    for (const s of rs) {
      if (s.l < prevLen) continue
      const d = (s.x - pts[i].x) ** 2 + (s.y - pts[i].y) ** 2
      if (d < best) { best = d; bl = s.l }
    }
    nodeLen[i] = bl; prevLen = bl
  }
  H.d = nodeLen[0] ?? 0; cruiseIdx = 1   // START parked at station 01 (visible), heading to 02
  lx = pts[0].x; ly = pts[0].y
  if (calm.value) staticPlace()
  else startLoop()
})

// reduced-motion / Lite: park at the first stop, no cruise
watch(calm, (c) => {
  if (c) { cancelAnimationFrame(raf); raf = 0; gsap.killTweensOf(tOp); tOp.v = 1; nextTick(staticPlace) }
  else startLoop()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  gsap.killTweensOf(tOp)
})
</script>

<style scoped>
.metro {
  position: absolute; inset: 0; overflow: hidden;
  background: linear-gradient(180deg, var(--od2-bg0, #86d6f1) 0%, var(--od2-bg1, #5cc2e8) 56%, var(--od2-bg2, #41b0d9) 100%);
  transition: background .9s linear;
}
/* very soft edge vignette — kept subtle on the bright sky */
.metro::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(132% 122% at 50% 42%, transparent 66%, rgba(20, 74, 104, var(--od2-vig, 0.07)) 100%);
}
.metro__svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }

.m-light { pointer-events: none; }

/* "The Living Line" — a CLEAN modern transit line (its own identity, distinct from OD2's
   realistic steel railway): one bold Apricot line with a soft drop shadow, and a white
   "traveled" core that grows behind the train. No sleepers/bolts → nothing to flip. */
.tk-line { fill: none; stroke: #E9915C; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round;
  filter: drop-shadow(0 1px 1.2px rgba(18, 52, 78, 0.28)); }
.tk-done { fill: none; stroke: #fff6ee; stroke-width: 0.8; stroke-linecap: round; opacity: 0.7; }

/* stations — uniform disc + number (numbers tinted to match the mock) */
.m-disc { fill: url(#mNode); stroke: #ffffff; stroke-width: 0.7; }
.m-num { fill: #284a72; font-weight: 800; text-anchor: middle; dominant-baseline: central;
  font-family: 'Nunito', system-ui, sans-serif; letter-spacing: 0.01em; font-variant-numeric: tabular-nums; }

/* arrival ring (one-shot) */
.m-arrive { fill: none; stroke: #E9915C; stroke-width: 0.9; transform-box: fill-box; transform-origin: center;
  animation: od2Arrive 0.8s cubic-bezier(0.23, 1, 0.32, 1) forwards; }
@keyframes od2Arrive { 0% { opacity: .9; transform: scale(0.6); } 100% { opacity: 0; transform: scale(3.2); } }

/* the train sprite — never rotates, soft contact shadow */
.m-train { filter: drop-shadow(0 1.1px 1.4px rgba(18, 52, 74, 0.35)); pointer-events: none; }
.m-train image { overflow: visible; }

.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
</style>
