<template>
  <div class="world scrollbar-hide">
    <div ref="mapRef" class="map" @pointermove="onMapMove" @pointerleave="onMapLeave" @pointerdown="tapWater">
      <!-- LIVING WATER WORLD (GPU water + ecosystem) — background only, owns no layout -->
      <WaterWorld ref="waterRef" :preview-hour="previewHour" />

      <!-- ── FLOATING ROCKS tracing the journey between stops (decor only) ── -->
      <div v-for="(rk, i) in rocks" :key="'rk' + i" class="rock"
           :style="{ left: rk.x + '%', top: rk.y + '%', width: rk.s + 'cqw', animationDelay: rk.d + 's', '--rot': rk.r + 'deg' }">
        <svg v-if="rk.v === 0" viewBox="0 0 40 26" aria-hidden="true">
          <ellipse cx="20" cy="21" rx="16" ry="4" fill="#0c2233" opacity="0.35" />
          <path d="M6,19 Q4,9 14,6 Q24,2 32,8 Q38,13 34,19 Q20,24 6,19 Z" fill="#9AA3AD" />
          <path d="M9,16 Q8,10 16,8 Q24,5 30,10 Q26,8 18,10 Q11,12 9,16 Z" fill="#C2CAD3" />
        </svg>
        <svg v-else-if="rk.v === 1" viewBox="0 0 40 26" aria-hidden="true">
          <ellipse cx="20" cy="21" rx="17" ry="4" fill="#0c2233" opacity="0.35" />
          <path d="M4,19 Q4,12 11,11 Q18,9 21,14 Q22,19 16,20 Q8,21 4,19 Z" fill="#8E97A1" />
          <path d="M22,19 Q22,13 28,11 Q35,10 37,15 Q37,19 31,20 Q25,21 22,19 Z" fill="#A8B1BA" />
          <path d="M7,16 Q9,12 15,12" stroke="#C2CAD3" stroke-width="1.6" fill="none" stroke-linecap="round" />
        </svg>
        <svg v-else viewBox="0 0 40 30" aria-hidden="true">
          <ellipse cx="20" cy="25" rx="15" ry="4" fill="#0c2233" opacity="0.35" />
          <path d="M7,23 Q5,14 14,11 Q24,8 32,13 Q36,18 32,23 Q19,27 7,23 Z" fill="#9AA3AD" />
          <path d="M10,19 Q10,14 17,12 Q24,11 28,14 Q22,13 16,15 Q11,16 10,19 Z" fill="#C2CAD3" />
          <path d="M14,11 q-1,-6 2,-8 M17,11 q1,-5 4,-6 M21,10 q0,-4 -1,-6" stroke="#4F9B5E" stroke-width="2" fill="none" stroke-linecap="round" />
        </svg>
      </div>

      <!-- ── GROWTH-STAGE MILESTONES (platform + plant illustrations) ── -->
      <div v-for="m in milestones" :key="m.key"
        class="ms" :class="[`ms--${m.key}`, { 'ms--locked': m.locked, 'is-live': m.live }]"
        :data-seq="m.seq" :style="{ left: m.x + '%', top: m.y + '%', width: m.w + 'cqw' }"
        :role="m.live ? 'button' : undefined" :tabindex="m.live ? 0 : undefined"
        :aria-label="`${m.key}${m.locked ? ' (locked)' : m.live ? ' — continue' : ''}`"
        @click="onTap(m.seq)" @keydown.enter.prevent="onTap(m.seq)" @keydown.space.prevent="onTap(m.seq)"
        @mouseenter="splashAt($event)">
        <i class="ms-ring" aria-hidden="true"></i>
        <img class="ms-img" :src="m.src" alt="" draggable="false" @load="onImgLoad" />
        <span v-if="m.locked" class="ms-lock">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="5" y="10.8" width="14" height="9.2" rx="2.2" />
            <path d="M8 10.8V7.2a4 4 0 0 1 8 0v3.6" />
          </svg>
        </span>
      </div>

      <!-- ── NUMBERED CHECKPOINT NODES ── -->
      <div v-for="nd in nodes" :key="nd.n"
        class="nd" :class="{ 'nd--locked': nd.locked, 'is-live': nd.live }"
        :data-seq="nd.seq" :style="{ left: nd.x + '%', top: nd.y + '%' }"
        :role="nd.live ? 'button' : undefined" :tabindex="nd.live ? 0 : undefined"
        :aria-label="`Stop ${pad(nd.n)}${nd.locked ? ' (locked)' : nd.live ? ' — continue' : ''}`"
        @click="onTap(nd.seq)" @keydown.enter.prevent="onTap(nd.seq)" @keydown.space.prevent="onTap(nd.seq)"
        @mouseenter="splashAt($event)">
        <span class="nd-shadow" aria-hidden="true"></span>
        <span class="nd-edge" aria-hidden="true"></span>
        <span class="nd-front">
          <svg v-if="nd.locked" class="nd-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="5" y="10.8" width="14" height="9.2" rx="2.2" />
            <path d="M8 10.8V7.2a4 4 0 0 1 8 0v3.6" />
          </svg>
          <span v-else class="nd-num">{{ pad(nd.n) }}</span>
        </span>
      </div>

      <!-- transfer spark (flies from the tapped stop to the next) -->
      <div ref="sparkRef" class="spark"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import gsap from 'gsap'
import { MILESTONES, NODES } from './worldAnchors.js'
import WaterWorld from './WaterWorld.vue'
import { usePerformance } from '../../shared/composables/usePerformance.js'

const props = defineProps({ previewHour: { default: null } })
const { reduced } = usePerformance()

// fade each plant illustration in once its webp decodes (no "pop")
function onImgLoad(e) { e.target.classList.add('img-on') }
const mapRef = ref(null)
const sparkRef = ref(null)
const waterRef = ref(null)

/* ── water interaction: cursor wake + ripples, node-hover splashes ── */
function onMapMove(e) {
  const r = mapRef.value?.getBoundingClientRect()
  if (!r || !r.width) return
  waterRef.value?.pointer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, true)
}
function onMapLeave() { waterRef.value?.pointer(0.5, 0.5, false) }
function splashAt(e) {
  const r = mapRef.value?.getBoundingClientRect()
  const t = e.currentTarget?.getBoundingClientRect()
  if (!r || !t) return
  waterRef.value?.splash((t.left + t.width / 2 - r.left) / r.width, (t.top + t.height / 2 - r.top) / r.height)
}
/* tap/click anywhere on the open water → splash right there */
function tapWater(e) {
  const r = mapRef.value?.getBoundingClientRect()
  if (!r || !r.width) return
  waterRef.value?.splash((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
}
const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
// Calm = honour the OS "reduce motion" setting OR the in-app Lite mode (low-end devices).
const calm = computed(() => reduce || reduced.value)
const pad = (n) => String(n).padStart(2, '0')

// Journey order: seed(1) → 02..05 → sprout(6) → 07..10 → sapling(11) → 12..15 → flowering(16) → 17..20 → fruiting(21)
const STAGES = { seed: 1, sprout: 6, sapling: 11, flowering: 16, fruiting: 21 }
const MAX_SEQ = 21

/* ── floating rocks tracing the path — seeded midpoints BETWEEN consecutive
   stops (pure decoration; derived from the same anchors, never moves them) ── */
const rocks = (() => {
  const order = []
  for (let s = 1; s <= MAX_SEQ; s++) {
    const msKey = Object.keys(STAGES).find((k) => STAGES[k] === s)
    const p = msKey ? MILESTONES.find((m) => m.key === msKey) : NODES.find((n) => n.n === s)
    if (p) order.push({ x: p.x, y: p.y })
  }
  let seed = 20260612
  const rng = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 0xffffffff)
  const out = []
  for (let i = 0; i < order.length - 1; i++) {
    const a = order[i], b = order[i + 1]
    const dx = b.x - a.x, dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    // a BAND of stones bridges each gap — at every step along the hop, drop
    // 1–3 stones side by side so the crossing reads wide, not single-file
    const count = Math.max(2, Math.min(5, Math.round(len / 4.5)))
    for (let j = 0; j < count; j++) {
      const t = 0.16 + ((j + 0.5) / count) * 0.68 + (rng() - 0.5) * 0.06
      const cluster = 1 + (rng() < 0.6 ? 1 : 0) + (rng() < 0.22 ? 1 : 0)
      for (let k = 0; k < cluster; k++) {
        const off = k === 0 ? (rng() - 0.5) * 1.2 : (rng() < 0.5 ? -1 : 1) * (1.4 + rng() * 1.6)
        const along = (rng() - 0.5) * 0.05
        out.push({
          x: +(a.x + dx * (t + along) + (-dy / len) * off).toFixed(2),
          y: +(a.y + dy * (t + along) + (dx / len) * off).toFixed(2),
          s: +((k === 0 ? 1.3 : 0.9) + rng() * 1.1).toFixed(2),
          v: (rng() * 3) | 0,
          d: +(rng() * 3).toFixed(2),
          r: +((rng() - 0.5) * 26).toFixed(1),
        })
      }
    }
  }
  return out
})()

// progress = highest unlocked stop (1 = only the seed open). Persisted across reloads.
const KEY = 'peech.world.progress'
function loadProgress() { try { return Math.min(MAX_SEQ, Math.max(1, parseInt(localStorage.getItem(KEY), 10) || 1)) } catch { return 1 } }
const progressSeq = ref(loadProgress())
function save() { try { localStorage.setItem(KEY, String(progressSeq.value)) } catch {} }

// `live` = the one interactive stop. For stops 1..20 it advances; for the
// fruiting tree (the final stop) it resets the whole journey.
const milestones = computed(() => MILESTONES.filter(m => !m.broken).map(m => {
  const seq = STAGES[m.key]
  return { ...m, seq, locked: seq > progressSeq.value, live: seq === progressSeq.value }
}))
const nodes = computed(() => NODES.map(nd => ({
  ...nd, seq: nd.n, locked: nd.n > progressSeq.value, live: nd.n === progressSeq.value,
})))

const transferring = ref(false)

// tap the current frontier stop → "transfer" to the next, unlocking it on arrival
function onTap(seq) {
  if (seq !== progressSeq.value || transferring.value) return
  // tapping the fruiting tree (final stop) resets the whole journey → everything locks again
  if (progressSeq.value >= MAX_SEQ) { progressSeq.value = 1; save(); return }
  const root = mapRef.value
  const fromEl = root?.querySelector(`[data-seq="${progressSeq.value}"]`)
  const toEl = root?.querySelector(`[data-seq="${progressSeq.value + 1}"]`)
  // celebration ripple bursts where the journey advances
  if (fromEl) {
    const r = root.getBoundingClientRect()
    const t = fromEl.getBoundingClientRect()
    waterRef.value?.splash((t.left + t.width / 2 - r.left) / r.width, (t.top + t.height / 2 - r.top) / r.height)
  }
  const finish = () => { progressSeq.value += 1; save(); transferring.value = false }
  if (!fromEl || !toEl || calm.value) { finish(); return }
  transferring.value = true
  flySpark(fromEl, toEl, finish)
}

// fly the spark precisely between the two stops' live centres (uses the actual
// rendered rects, so it tracks the float offset exactly — no drift)
let sparkTl = null
function flySpark(fromEl, toEl, done) {
  const root = mapRef.value, spark = sparkRef.value
  if (!root || !spark) { done(); return }
  const mr = root.getBoundingClientRect()
  const centre = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - mr.left + r.width / 2, y: r.top - mr.top + r.height / 2 } }
  const start = centre(fromEl)
  // xPercent/yPercent -50 = GSAP-native centering (no CSS translate fighting the
  // transform), so the spark's centre sits exactly on left/top.
  gsap.set(spark, { display: 'block', left: start.x + 'px', top: start.y + 'px', xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 0.5, opacity: 0 })
  const p = { t: 0 }
  sparkTl?.kill()
  sparkTl = gsap.timeline({ onComplete: () => { gsap.set(spark, { display: 'none' }); done() } })
  sparkTl
    .to(spark, { opacity: 1, scale: 1, duration: 0.14, ease: 'power2.out' }, 0)
    // re-read both LIVE centres each frame → lands exactly on the (bobbing) target
    .to(p, { t: 1, duration: 0.6, ease: 'power2.inOut', onUpdate: () => {
      const a = centre(fromEl), b = centre(toEl)
      gsap.set(spark, { left: (a.x + (b.x - a.x) * p.t) + 'px', top: (a.y + (b.y - a.y) * p.t) + 'px' })
    } }, 0.02)
    .to(spark, { opacity: 0, scale: 0.4, duration: 0.16, ease: 'power2.in' }, '>-0.03')
}

let floats = []
function animate() {
  const root = mapRef.value
  if (!root || calm.value) return
  // gentle continuous float (GSAP's transform composes with the `translate`
  // centering — anchors stay put). Nodes bob; the big plant illustrations get
  // a MINIMAL drift so they read as resting on the water, not swinging.
  gsap.utils.toArray(root.querySelectorAll('.nd')).forEach((el, i) => {
    floats.push(gsap.to(el, {
      y: gsap.utils.random(-7, -3.5),
      duration: gsap.utils.random(1.7, 2.6),
      repeat: -1, yoyo: true, ease: 'sine.inOut',
      delay: i * 0.04,
    }))
  })
  // the growth-stage plants stay perfectly still — only the nodes float
}
onMounted(() => nextTick(animate))
onBeforeUnmount(() => { floats.forEach(t => t.kill()); floats = []; sparkTl?.kill() })
</script>

<style scoped>
.world { width: 100%; height: 100%; overflow: hidden; -webkit-overflow-scrolling: touch; background: #0a1825; }
.map { position: relative; width: 100%; height: 100%; margin: auto; container-type: size; }

/* floating rocks along the path (decor) — gentle bob, behind every stop */
.rock {
  position: absolute; translate: -50% -50%; pointer-events: none; user-select: none;
  rotate: var(--rot, 0deg); z-index: 0;
  animation: rockBob 3.8s ease-in-out infinite alternate;
}
.rock svg { display: block; width: 100%; height: auto; }
@keyframes rockBob { from { transform: translateY(-2px); } to { transform: translateY(2.5px); } }

/* growth-stage milestones — illustration already includes the stone platform,
   floating directly on the water (no raft; small drifting pads live in the bg) */
.ms { position: absolute; translate: -50% -50%; pointer-events: none; user-select: none; }
/* soft expanding water ring around the live stage */
.ms-ring {
  position: absolute; left: 50%; bottom: -14%; translate: -50% 0; z-index: -2;
  width: 130%; aspect-ratio: 100 / 34; border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35); opacity: 0;
}
.ms.is-live .ms-ring { animation: padRing 2.6s ease-out infinite; }
@keyframes padRing { 0% { opacity: 0.5; scale: 0.78 1; } 100% { opacity: 0; scale: 1.35 1.6; } }
.ms-img { display: block; width: 100%; height: auto; filter: drop-shadow(0 0.6cqw 0.7cqw rgba(0, 0, 0, .32)); opacity: 0; transition: opacity .45s ease; }
.ms-img.img-on { opacity: 1; }
.ms--locked .ms-img { filter: grayscale(.9) brightness(.56) drop-shadow(0 0.5cqw 0.6cqw rgba(0, 0, 0, .4)); }
.ms-lock {
  position: absolute; top: 50%; left: 50%; translate: -50% -50%;
  width: 5cqw; height: 5cqw; display: grid; place-items: center; color: #f4f1ea;
  filter: drop-shadow(0 0.22cqw 0.34cqw rgba(0, 0, 0, .6));
}
.ms-lock svg { width: 100%; height: 100%; }
.ms.is-live { pointer-events: auto; cursor: pointer; }
.ms.is-live::after {
  content: ''; position: absolute; inset: -4%; border-radius: 50%; z-index: -1; pointer-events: none;
  background: radial-gradient(circle, rgba(255, 224, 130, .55), transparent 66%);
  animation: invitePulse 1.8s ease-in-out infinite;
}

/* numbered nodes — 3D "pushable" apricot buttons. The outer .nd keeps position +
   GSAP float (transform); the inner layers do the 3D push, so their transforms
   compose with the float instead of fighting it. */
.nd {
  position: absolute; translate: -50% -50%;
  width: 6.4cqw; height: 6.4cqw;
  will-change: transform; pointer-events: none;
}
.nd-shadow, .nd-edge, .nd-front { position: absolute; inset: 0; border-radius: 50%; }
.nd-shadow {
  background: rgba(38, 22, 8, 0.42); filter: blur(0.4cqw);
  transform: translateY(0.32cqw);
  transition: transform 600ms cubic-bezier(0.3, 0.7, 0.4, 1);
}
.nd-edge { background: linear-gradient(to right, #a85e2b 0%, #cd7a40 8%, #b3672f 92%, #8c4f22 100%); }
.nd-front {
  display: grid; place-items: center;
  background: radial-gradient(circle at 38% 30%, #f8b673, #ec934f 78%);
  transform: translateY(-0.6cqw);
  transition: transform 600ms cubic-bezier(0.3, 0.7, 0.4, 1);
}
.nd-num { font-weight: 800; font-size: 2.5cqw; line-height: 1; color: #fff; letter-spacing: .01em;
  text-shadow: 0 0.12cqw 0.16cqw rgba(120, 50, 10, .45); }
.nd-lock { width: 3cqw; height: 3cqw; color: #fff; opacity: .92; }

/* locked = dimmer/desaturated apricot (still orange, clearly muted), still raised */
.nd--locked .nd-front { background: radial-gradient(circle at 38% 30%, #d3ab86, #b07f55 78%); filter: saturate(.8) brightness(.93); }
.nd--locked .nd-edge { background: linear-gradient(to right, #835636 0%, #9c6c45 8%, #885b39 92%, #6c462a 100%); }
.nd--locked .nd-num, .nd--locked .nd-lock { color: #fdf6ee; text-shadow: none; opacity: .9; }

/* live = interactive: hover lifts, press sinks (the pushable feel) */
.nd.is-live { pointer-events: auto; cursor: pointer; }
.nd.is-live::before {
  content: ''; position: absolute; inset: -16%; border-radius: 50%; pointer-events: none; z-index: -1;
  background: radial-gradient(circle, rgba(255, 224, 130, .75), transparent 70%);
  animation: invitePulse 1.6s ease-in-out infinite;
}
.nd.is-live:hover .nd-front { transform: translateY(-0.92cqw); transition: transform 250ms cubic-bezier(0.3, 0.7, 0.4, 1.5); }
.nd.is-live:hover .nd-shadow { transform: translateY(0.6cqw); transition: transform 250ms cubic-bezier(0.3, 0.7, 0.4, 1.5); }
.nd.is-live:active .nd-front { transform: translateY(-0.2cqw); transition: transform 40ms; }
.nd.is-live:active .nd-shadow { transform: translateY(0.12cqw); transition: transform 40ms; }

/* transfer spark */
.spark {
  position: absolute; /* centering handled by GSAP xPercent/yPercent -50 */
  width: 2.6cqw; height: 2.6cqw; border-radius: 50%;
  display: none; pointer-events: none; z-index: 6;
  background: radial-gradient(circle, #ffffff 10%, #ffd86a 55%, rgba(255, 216, 106, 0) 72%);
  box-shadow: 0 0 1.4cqw rgba(255, 216, 106, .95), 0 0 0.5cqw #ffffff;
}

/* keyboard focus ring for the interactive stops */
.nd:focus-visible, .ms:focus-visible { outline: 3px solid #ffd86a; outline-offset: 3px; border-radius: 50%; }

@keyframes invitePulse { 0%, 100% { opacity: .35; transform: scale(.82); } 50% { opacity: .92; transform: scale(1.12); } }
@media (prefers-reduced-motion: reduce) {
  .ms.is-live::after, .nd.is-live::before, .ms.is-live .ms-ring, .rock { animation: none; }
}
</style>
