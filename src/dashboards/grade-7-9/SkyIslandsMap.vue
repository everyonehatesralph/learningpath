<template>
  <!--
    Grade 7-9 — Floating Islands journey. Cloned from the Grade 4-6 world map
    (same milestone + numbered-node + tap-to-advance system) but set over a flat
    blue sky with five floating-island illustrations (float1–float5). Placements
    come from skyIslandsAnchors.js; tap the glowing stop to advance, tap the last
    island to restart the journey.
  -->
  <div class="sky scrollbar-hide">
    <div ref="mapRef" class="map" :style="mapStyle">
      <!-- ── FLOATING ISLAND MILESTONES ── -->
      <div v-for="m in islands" :key="m.key"
        class="isl" :class="[`isl--${m.key}`, { 'isl--locked': m.locked, 'is-live': m.live }]"
        :data-seq="m.seq" :style="{ left: m.x + '%', top: m.y + '%', width: m.w + 'cqw' }"
        :role="m.live ? 'button' : undefined" :tabindex="m.live ? 0 : undefined"
        :aria-label="`Island ${m.seq}${m.locked ? ' (locked)' : m.live ? ' — continue' : ''}`"
        @click="onTap(m.seq)" @keydown.enter.prevent="onTap(m.seq)" @keydown.space.prevent="onTap(m.seq)">
        <img class="isl-img" :src="m.src" alt="" draggable="false" @load="onImgLoad" />
        <span v-if="m.locked" class="isl-lock">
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
        @click="onTap(nd.seq)" @keydown.enter.prevent="onTap(nd.seq)" @keydown.space.prevent="onTap(nd.seq)">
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

      <!-- cartoon bat traveller — flies from the tapped stop to the next on advance -->
      <div ref="batRef" class="bat-traveler" aria-hidden="true">
        <svg class="bat" viewBox="0 0 72 44">
          <g class="wing wl"><path d="M28,19 Q15,7 3,14 Q12,15 9,20 Q17,19 13,25 Q21,24 18,29 Q25,28 27,31 L29,22 Z" fill="#4a3a64" /></g>
          <g class="wing wr"><path d="M44,19 Q57,7 69,14 Q60,15 63,20 Q55,19 59,25 Q51,24 54,29 Q47,28 45,31 L43,22 Z" fill="#4a3a64" /></g>
          <g class="bat-body">
            <path d="M30,14 L27,4 L35,12 Z" fill="#4a3a64" /><path d="M42,14 L45,4 L37,12 Z" fill="#4a3a64" />
            <path d="M30.5,13 L29,7 L33,12 Z" fill="#b98fd6" /><path d="M41.5,13 L43,7 L39,12 Z" fill="#b98fd6" />
            <ellipse cx="36" cy="24" rx="9.5" ry="10.5" fill="#5a4878" />
            <ellipse cx="36" cy="27.5" rx="5.5" ry="6.5" fill="#7a64a0" />
            <circle cx="32.5" cy="22" r="2.4" fill="#fff" /><circle cx="39.5" cy="22" r="2.4" fill="#fff" />
            <circle cx="33" cy="22.3" r="1.1" fill="#241a33" /><circle cx="39" cy="22.3" r="1.1" fill="#241a33" />
            <path d="M33.5,28.5 Q36,30.5 38.5,28.5" stroke="#241a33" stroke-width="0.8" fill="none" stroke-linecap="round" />
          </g>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import gsap from 'gsap'
import { ISLANDS, STAGES, NODES, ISLAND_SCALE, NODE_SIZE, NODE_COLOR } from './skyIslandsAnchors.js'
import { usePerformance } from '../../shared/composables/usePerformance.js'

const { reduced } = usePerformance()
function onImgLoad(e) { e.target.classList.add('img-on') }
const mapRef = ref(null)
const batRef = ref(null)
const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const calm = computed(() => reduce || reduced.value)
const pad = (n) => String(n).padStart(2, '0')

const MAX_SEQ = 21

// progress = highest unlocked stop (1 = only the first island open). Persisted.
const KEY = 'peech.sky.progress'
function loadProgress() { try { return Math.min(MAX_SEQ, Math.max(1, parseInt(localStorage.getItem(KEY), 10) || 1)) } catch { return 1 } }
const progressSeq = ref(loadProgress())
function save() { try { localStorage.setItem(KEY, String(progressSeq.value)) } catch {} }

// node size + colour come from the anchors (editable there, like atmosphereAnchors5)
const mapStyle = { '--node-size': NODE_SIZE + 'cqw', '--node-color': NODE_COLOR }

const islands = computed(() => ISLANDS.map(m => {
  const seq = STAGES[m.key]
  // `w` (per island) × ISLAND_SCALE (global) → final island width
  return { ...m, w: +(m.w * ISLAND_SCALE).toFixed(2), seq, locked: seq > progressSeq.value, live: seq === progressSeq.value }
}))
const nodes = computed(() => NODES.map(nd => ({
  ...nd, seq: nd.n, locked: nd.n > progressSeq.value, live: nd.n === progressSeq.value,
})))

const transferring = ref(false)

// tap the current frontier stop → "transfer" to the next, unlocking it on arrival
function onTap(seq) {
  if (seq !== progressSeq.value || transferring.value) return
  // tapping the final island resets the whole journey → everything locks again
  if (progressSeq.value >= MAX_SEQ) { progressSeq.value = 1; save(); return }
  const root = mapRef.value
  const fromEl = root?.querySelector(`[data-seq="${progressSeq.value}"]`)
  const toEl = root?.querySelector(`[data-seq="${progressSeq.value + 1}"]`)
  const finish = () => { progressSeq.value += 1; save(); transferring.value = false }
  if (!fromEl || !toEl || calm.value) { finish(); return }
  transferring.value = true
  flyBat(fromEl, toEl, finish)
}

// the cartoon bat swoops from the current stop to the next in a gentle arc
let batTl = null
function flyBat(fromEl, toEl, done) {
  const root = mapRef.value, bat = batRef.value
  if (!root || !bat) { done(); return }
  const mr = root.getBoundingClientRect()
  const centre = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - mr.left + r.width / 2, y: r.top - mr.top + r.height / 2 } }
  const start = centre(fromEl)
  // start the bat's centre exactly on the FROM stop's centre. xPercent/yPercent
  // -50 (GSAP-native centering) keeps the SVG's centre on left/top — no CSS
  // translate fighting GSAP's transform, so it sits dead-centre.
  gsap.set(bat, { display: 'block', left: start.x + 'px', top: start.y + 'px', xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 0.45, opacity: 0 })
  const p = { t: 0 }
  batTl?.kill()
  batTl = gsap.timeline({ onComplete: () => { gsap.set(bat, { display: 'none' }); done() } })
  batTl
    .to(bat, { opacity: 1, scale: 1, duration: 0.18, ease: 'back.out(2)' }, 0)
    // …fly straight, re-reading both LIVE centres each frame so it lands its
    // centre exactly on the TO stop's centre even while the stops bob.
    .to(p, { t: 1, duration: 0.66, ease: 'power1.inOut', onUpdate: () => {
      const a = centre(fromEl), b = centre(toEl)
      gsap.set(bat, { left: (a.x + (b.x - a.x) * p.t) + 'px', top: (a.y + (b.y - a.y) * p.t) + 'px' })
    } }, 0.06)
    .to(bat, { opacity: 0, scale: 0.5, duration: 0.18, ease: 'power2.in' }, '>-0.03')
}

let floats = []
function animate() {
  const root = mapRef.value
  if (!root || calm.value) return
  // only the numbered nodes bob; the islands stay completely still
  gsap.utils.toArray(root.querySelectorAll('.nd')).forEach((el, i) => {
    floats.push(gsap.to(el, { y: gsap.utils.random(-7, -3.5), duration: gsap.utils.random(1.7, 2.6), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.04 }))
  })
}
onMounted(() => nextTick(animate))
onBeforeUnmount(() => { floats.forEach(t => t.kill()); floats = []; batTl?.kill() })
</script>

<style scoped>
/* overlays the animated HeavenBackground sky — transparent so it shows through */
.sky { position: absolute; inset: 0; overflow: hidden; -webkit-overflow-scrolling: touch; }
.map { position: relative; width: 100%; height: 100%; margin: auto; container-type: size; background: transparent; }

/* floating-island milestones */
.isl { position: absolute; translate: -50% -50%; pointer-events: none; user-select: none; will-change: transform; }
.isl-img { display: block; width: 100%; height: auto; filter: drop-shadow(0 0.7cqw 0.8cqw rgba(20, 50, 90, .28)); opacity: 0; transition: opacity .45s ease; }
.isl-img.img-on { opacity: 1; }
.isl--locked .isl-img { filter: grayscale(.85) brightness(.62) drop-shadow(0 0.5cqw 0.6cqw rgba(20, 50, 90, .32)); }
.isl-lock {
  position: absolute; top: 46%; left: 50%; translate: -50% -50%;
  width: 5cqw; height: 5cqw; display: grid; place-items: center; color: #f4f1ea;
  filter: drop-shadow(0 0.22cqw 0.34cqw rgba(0, 0, 0, .55));
}
.isl-lock svg { width: 100%; height: 100%; }
.isl.is-live { pointer-events: auto; cursor: pointer; }
.isl.is-live::after {
  content: ''; position: absolute; inset: -10%; border-radius: 50%; z-index: -1; pointer-events: none;
  /* soft smoky haze (not a gold glow) — cool grey mist that breathes */
  background: radial-gradient(circle, rgba(216, 223, 234, .42), rgba(186, 196, 212, .14) 46%, transparent 72%);
  filter: blur(4px);
  animation: invitePulse 2.6s ease-in-out infinite;
}

/* numbered nodes — 3D "pushable" apricot buttons (matches Grade 4-6). Outer .nd
   keeps position + node bob (transform); inner layers do the 3D push. */
.nd {
  position: absolute; translate: -50% -50%;
  width: var(--node-size, 6.4cqw); height: var(--node-size, 6.4cqw);
  will-change: transform; pointer-events: none;
}
.nd-shadow, .nd-edge, .nd-front { position: absolute; inset: 0; border-radius: 50%; }
.nd-shadow {
  background: rgba(20, 30, 50, 0.42); filter: blur(0.4cqw);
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
.nd-num { font-weight: 800; font-size: calc(var(--node-size, 6.4cqw) * 0.39); line-height: 1; color: #fff; letter-spacing: .01em;
  text-shadow: 0 0.12cqw 0.16cqw rgba(120, 50, 10, .45); }
.nd-lock { width: calc(var(--node-size, 6.4cqw) * 0.47); height: calc(var(--node-size, 6.4cqw) * 0.47); color: #fff; opacity: .92; }

/* locked = dimmer apricot, still a raised button */
.nd--locked .nd-front { background: radial-gradient(circle at 38% 30%, #d3ab86, #b07f55 78%); filter: saturate(.8) brightness(.93); }
.nd--locked .nd-edge { background: linear-gradient(to right, #835636 0%, #9c6c45 8%, #885b39 92%, #6c462a 100%); }
.nd--locked .nd-num, .nd--locked .nd-lock { color: #fdf6ee; text-shadow: none; opacity: .9; }

/* live = interactive: hover lifts, press sinks. Smoke-grey invite glow (kept). */
.nd.is-live { pointer-events: auto; cursor: pointer; }
.nd.is-live::before {
  content: ''; position: absolute; inset: -16%; border-radius: 50%; pointer-events: none; z-index: -1;
  background: radial-gradient(circle, rgba(216, 223, 234, .72), transparent 70%);
  animation: invitePulse 1.6s ease-in-out infinite;
}
.nd.is-live:hover .nd-front { transform: translateY(-0.92cqw); transition: transform 250ms cubic-bezier(0.3, 0.7, 0.4, 1.5); }
.nd.is-live:hover .nd-shadow { transform: translateY(0.6cqw); transition: transform 250ms cubic-bezier(0.3, 0.7, 0.4, 1.5); }
.nd.is-live:active .nd-front { transform: translateY(-0.2cqw); transition: transform 40ms; }
.nd.is-live:active .nd-shadow { transform: translateY(0.12cqw); transition: transform 40ms; }

/* cartoon bat traveller */
.bat-traveler {
  position: absolute; /* centering handled by GSAP xPercent/yPercent -50 */
  width: 5cqw; display: none; pointer-events: none; z-index: 6;
  filter: drop-shadow(0 0.4cqw 0.4cqw rgba(0, 0, 0, .42));
}
.bat { display: block; width: 100%; height: auto; overflow: visible; }
.wing { transform-box: fill-box; }
.wl { transform-origin: 92% 42%; animation: batFlapL .16s ease-in-out infinite alternate; }
.wr { transform-origin: 8% 42%; animation: batFlapR .16s ease-in-out infinite alternate; }
@keyframes batFlapL { from { transform: rotate(11deg); } to { transform: rotate(-17deg); } }
@keyframes batFlapR { from { transform: rotate(-11deg); } to { transform: rotate(17deg); } }

.nd:focus-visible, .isl:focus-visible { outline: 3px solid #ffe08a; outline-offset: 3px; border-radius: 50%; }

@keyframes invitePulse { 0%, 100% { opacity: .35; transform: scale(.82); } 50% { opacity: .92; transform: scale(1.12); } }
@media (prefers-reduced-motion: reduce) { .isl.is-live::after, .nd.is-live::before, .wing { animation: none; } }
</style>
