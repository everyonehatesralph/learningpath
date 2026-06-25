<template>
  <div class="tpath" role="img" :aria-label="ariaLabel">
    <div class="tpath__stage" ref="stageRef">
      <!-- Earth: the rocket's launch pad (tap to begin) -->
      <div
        class="tpath__planet tpath__earth"
        :class="{ 'is-live': rocketStop === -1 && !flying }"
        :style="pos(EARTH)"
        @click="onEarthClick"
      >
        <img :src="EARTH_SRC" alt="" draggable="false" />
        <span class="tpath__start">Start</span>
      </div>

      <!-- checkpoints: 05 blue + 10 candy-red are chapter-finish markers; the rest lock/unlock -->
      <div
        v-for="(nd, i) in PATH_NODES"
        :key="nd.n"
        class="tpath__node"
        :class="[nodePlanet(i) ? ['is-planet', planetKey(i)] : colorClass(i), { 'is-locked': isLocked(i), 'is-live': i === rocketStop && !flying }]"
        :data-i="i"
        :style="nodeStyle(nd, i)"
        @click="onNodeClick(i)"
      >
        <img v-if="nodePlanet(i)" class="tpath__node-img" :src="nodePlanet(i)" alt="" draggable="false" />
        <span v-else-if="!isLocked(i)">{{ nd.label }}</span>
        <svg v-if="isLocked(i)" class="tpath__lock" :class="{ 'tpath__lock--p': nodePlanet(i) }" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="10.5" width="14" height="9.6" rx="2.3" fill="currentColor" />
          <path d="M7.7 10.5V7.4a4.3 4.3 0 0 1 8.6 0v3.1" fill="none" stroke="currentColor" stroke-width="2.1" />
        </svg>
      </div>

      <!-- Saturn: finish — locked until the rocket reaches it; then tap to lock all & restart -->
      <div
        class="tpath__planet tpath__moon"
        :class="{ 'is-live': rocketStop === SATURN_STOP && !flying, 'is-locked': rocketStop !== SATURN_STOP }"
        :style="pos(MOON)"
        @click="onSaturnClick"
      >
        <img :src="SATURN_SRC" alt="" draggable="false" aria-hidden="true" />
        <svg v-if="rocketStop !== SATURN_STOP" class="tpath__lock tpath__lock--p" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="10.5" width="14" height="9.6" rx="2.3" fill="currentColor" />
          <path d="M7.7 10.5V7.4a4.3 4.3 0 0 1 8.6 0v3.1" fill="none" stroke="currentColor" stroke-width="2.1" />
        </svg>
        <span v-else class="tpath__finish">FINISH</span>
      </div>

      <div class="tpath__smoke" ref="smokeRef" aria-hidden="true"></div>
      <div class="tpath__rocket" ref="rocketRef" aria-hidden="true">
        <img :src="ROCKET_SRC" alt="" draggable="false" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
import { EARTH_SRC, SATURN_SRC, ROCKET_SRC, NODE_PLANETS, EARTH, MOON, PATH_NODES } from './tertiaryPath.js'

const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// coordinates are % of the container (edit them in tertiaryPath.js)
const pos = (p) => ({ left: p.x + '%', top: p.y + '%' })
const nodeStyle = (nd, i) => {
  const dur = 4.6 + (i % 5) * 0.55
  return {
    ...pos(nd),
    '--amp': (2.2 + (i % 3) * 0.6).toFixed(2) + 'px',
    '--dur': dur.toFixed(2) + 's',
    '--phase': '-' + ((i * 0.83) % dur).toFixed(2) + 's',
  }
}

// rocketStop: -1 = Earth (start) · 0..12 = checkpoints 02..14 · 13 = docked at Saturn (finish)
const SATURN_STOP = PATH_NODES.length
const rocketStop = ref(-1)
const unlocked = ref(new Set())
const flying = ref(false)

// Color = identity (05 blue, 10 candy-red chapter-finish markers); lock = progress.
function colorClass(i) {
  const n = PATH_NODES[i].n
  if (n === 5) return 'c-blue'
  if (n === 10) return 'c-candy'
  return 'c-plain'
}
function isLocked(i) { return !unlocked.value.has(i) }
function nodePlanet(i) { return NODE_PLANETS[PATH_NODES[i].n] || null }
function planetKey(i) { return PATH_NODES[i].n === 6 ? 'is-mars' : 'is-jupiter' }

const stageRef = ref(null)
const rocketRef = ref(null)
const smokeRef = ref(null)
let puffTimer = null
let flightDir = { x: 0, y: -1 }

// ── Magnet (React Bits, ported): nodes + planets lean toward the cursor ──
function setMag(el, e, cx, cy, radius, pad, strength) {
  const dx = Math.abs(cx - e.clientX), dy = Math.abs(cy - e.clientY)
  if (dx < radius + pad && dy < radius + pad) {
    el.style.setProperty('--mx', ((e.clientX - cx) / strength).toFixed(1) + 'px')
    el.style.setProperty('--my', ((e.clientY - cy) / strength).toFixed(1) + 'px')
  } else if (el.style.getPropertyValue('--mx') !== '0px') {
    el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px')
  }
}
function onPointerMove(e) {
  const stage = stageRef.value
  if (!stage) return
  const sr = stage.getBoundingClientRect()
  const cx = (p) => sr.left + (p.x / 100) * sr.width
  const cy = (p) => sr.top + (p.y / 100) * sr.height
  const nodeR = Math.max(17, 0.0525 * sr.height) // 10.5cqh circle node
  const nodeEls = stage.querySelectorAll('.tpath__node')
  for (let i = 0; i < nodeEls.length; i++) {
    const n = PATH_NODES[i].n
    const r = n === 6 ? 0.09 * sr.height : n === 11 ? 0.14 * sr.height : nodeR // mars / jupiter bigger
    setMag(nodeEls[i], e, cx(PATH_NODES[i]), cy(PATH_NODES[i]), r, 42, 4)
  }
  const earth = stage.querySelector('.tpath__earth')
  if (earth) setMag(earth, e, cx(EARTH), cy(EARTH), 0.105 * sr.height, 55, 6)
  const moon = stage.querySelector('.tpath__moon')
  if (moon) setMag(moon, e, cx(MOON), cy(MOON), 0.15 * sr.height, 50, 6)
}

onMounted(() => { if (!reduce) window.addEventListener('mousemove', onPointerMove) })
onBeforeUnmount(() => {
  stopSmoke()
  if (rocketRef.value) gsap.killTweensOf(rocketRef.value)
  window.removeEventListener('mousemove', onPointerMove)
})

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

function onEarthClick() { if (rocketStop.value === -1 && !flying.value) launch() }
function onNodeClick(i) { if (i === rocketStop.value && !flying.value) launch() }
function onSaturnClick() { if (rocketStop.value === SATURN_STOP && !flying.value) resetJourney() }
function resetJourney() { rocketStop.value = -1; unlocked.value = new Set() } // tap Saturn → lock all, back to Earth

// Appear at the current spot's edge (aimed at the next) → prepare ~2s → fly the gap → unlock → fade.
function launch() {
  if (flying.value || !rocketRef.value || !stageRef.value) return
  const fromIdx = rocketStop.value
  const toIdx = fromIdx + 1
  const last = PATH_NODES.length - 1
  flying.value = true

  const stage = stageRef.value.getBoundingClientRect()
  const rel = (p) => ({ x: (p.x / 100) * stage.width, y: (p.y / 100) * stage.height })
  const A = rel(fromIdx === -1 ? EARTH : PATH_NODES[fromIdx])
  const B = rel(toIdx <= last ? PATH_NODES[toIdx] : MOON)

  const rectOf = (sel) => { const el = stageRef.value.querySelector(sel); return el ? el.getBoundingClientRect() : null }
  // radius = box HEIGHT/2 = the visible disc for both circle nodes (square) and planet nodes (wide box)
  let radiusA, radiusB
  if (fromIdx === -1) { const er = rectOf('.tpath__earth'); radiusA = er ? er.height / 2 : 40 }
  else { const cr = rectOf(`[data-i="${fromIdx}"]`); radiusA = cr ? cr.height / 2 : 22 }
  if (toIdx <= last) { const dr = rectOf(`[data-i="${toIdx}"]`); radiusB = dr ? dr.height / 2 : 22 }
  else { const mr = rectOf('.tpath__moon'); radiusB = mr ? (mr.height / 2) * 0.72 : 40 }

  const ddx = B.x - A.x, ddy = B.y - A.y
  const dist = Math.hypot(ddx, ddy) || 1
  const ux = ddx / dist, uy = ddy / dist
  flightDir = { x: ux, y: uy }
  const gap = 4
  const start = { x: A.x + ux * (radiusA + gap), y: A.y + uy * (radiusA + gap) }
  const end = { x: B.x - ux * (radiusB + gap), y: B.y - uy * (radiusB + gap) }
  const angle = (Math.atan2(uy, ux) * 180) / Math.PI + 90 // rocket art points up → +90 aligns its nose with the flight path

  gsap.set(rocketRef.value, {
    left: (start.x / stage.width) * 100 + '%',
    top: (start.y / stage.height) * 100 + '%',
    xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: angle, scale: 1, opacity: 0,
  })
  const dxPx = end.x - start.x, dyPx = end.y - start.y

  const advance = () => {
    if (toIdx > last) { rocketStop.value = SATURN_STOP } // dock at Saturn — wait for a tap to lock-all/restart
    else { unlocked.value = new Set(unlocked.value).add(toIdx); rocketStop.value = toIdx }
  }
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
    .to(rocketRef.value, { scale: 1.08, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.32) // prepare ~0.7s
    .call(startSmoke, null, 0.38)
    .call(() => rocketRef.value?.classList.add('is-vibrating'), null, 0.38)
    .to(rocketRef.value, { x: -ux * back, y: -uy * back, duration: 0.16, ease: 'power2.in' }, 1.02)
    .call(() => rocketRef.value?.classList.add('is-thrust'), null, 1.18) // stronger shake while flying
    .to(rocketRef.value, { x: dxPx, y: dyPx, duration: 0.66, ease: 'power3.inOut' }, 1.18)
    .call(() => rocketRef.value?.classList.remove('is-thrust'), null, 1.84)
}

const ariaLabel = `Earth-to-Moon journey: ${PATH_NODES.length} checkpoints; chapter-finish markers at 05 and 10.`
</script>

<style scoped>
.tpath {
  position: absolute;
  inset: 0;
  z-index: 2;
  container-type: size;
  pointer-events: none;
}

/* Fill the whole content area so the path occupies the full width (incl. the side
   space when the sidebar collapses). Node SIZES are cqh (height-based) so they stay
   round; only their % POSITIONS spread to fill left↔right. */
.tpath__stage {
  position: absolute;
  inset: 0;
  container-type: size;
}

/* ── checkpoints ── */
.tpath__node {
  position: absolute;
  /* centering + magnet offset live in the translate property; drift stays in transform */
  translate: calc(-50% + var(--mx, 0px)) calc(-50% + var(--my, 0px));
  box-sizing: border-box;
  width: max(34px, 10.5cqh);
  height: max(34px, 10.5cqh);
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: max(11px, 3.6cqh);
  letter-spacing: 0.2px;
  border: 0.4cqh solid transparent;
  transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, color 0.35s ease, translate 0.3s ease-out;
  animation: tpDrift var(--dur, 5s) ease-in-out var(--phase, 0s) infinite;
}
.tpath__node span { transform: translateY(0.12cqh); }
.tpath__lock { width: 46%; height: 46%; color: currentColor; }
@keyframes tpDrift {
  0%, 100% { transform: translateY(calc(var(--amp) * -1)); }
  50% { transform: translateY(var(--amp)); }
}

/* plain checkpoints: transparent when locked, white when unlocked */
.tpath__node.c-plain.is-locked {
  background: rgba(120, 150, 200, 0.07);
  border-color: rgba(170, 198, 236, 0.5);
  color: rgba(196, 216, 244, 0.9);
}
.tpath__node.c-plain:not(.is-locked) {
  background: #ffffff;
  color: #1b3c78;
  box-shadow: 0 0.4cqh 1.1cqh rgba(0, 0, 0, 0.42);
}
/* chapter-finish markers: keep their colour locked OR unlocked; lock icon (currentColor) shows while locked */
.tpath__node.c-blue {
  background: #0d54a8;
  color: #ffffff;
  box-shadow: 0 0.4cqh 1.1cqh rgba(0, 0, 0, 0.42), 0 0 1.6cqh rgba(31, 120, 220, 0.5);
}
.tpath__node.c-candy {
  background: #e8294b; /* candy red */
  color: #ffffff;
  box-shadow: 0 0.4cqh 1.1cqh rgba(0, 0, 0, 0.42), 0 0 1.6cqh rgba(232, 41, 75, 0.55);
}
/* 05 / 10 are a touch smaller than the white checkpoints (matches the reference) */
.tpath__node.c-blue,
.tpath__node.c-candy { width: max(32px, 9.5cqh); height: max(32px, 9.5cqh); }

/* planet checkpoints (Mars node 06 / Jupiter node 11): the image replaces the circle */
.tpath__node.is-planet {
  width: auto;
  aspect-ratio: 700 / 495;
  background: transparent;
  border: 0;
  box-shadow: none;
}
.tpath__node.is-mars { height: 18cqh; }
.tpath__node.is-jupiter { height: 28cqh; }
.tpath__node-img {
  width: 100%; height: 100%; object-fit: contain; display: block;
  filter: drop-shadow(0 0.4cqh 0.9cqh rgba(0, 0, 0, 0.45));
  transition: filter 0.4s ease;
}
.tpath__node.is-planet.is-locked .tpath__node-img {
  filter: grayscale(0.9) brightness(0.5) drop-shadow(0 0.3cqh 0.6cqh rgba(0, 0, 0, 0.4));
}
.tpath__lock--p {
  position: absolute;
  left: 50%; top: 50%;
  transform: translate(-50%, -50%);
  width: 30%; height: 30%;
  color: #ffffff;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.7));
}

/* current spot = tappable, with an inviting radar ring */
.tpath__node.is-live { pointer-events: auto; cursor: pointer; }
.tpath__earth.is-live { pointer-events: auto; cursor: pointer; }
.tpath__node.is-live::after {
  content: '';
  position: absolute;
  inset: -16%;
  border-radius: 50%;
  border: 0.3cqh solid rgba(255, 255, 255, 0.6);
  pointer-events: none;
  animation: tpRing 1.7s ease-out infinite;
}
@keyframes tpRing {
  0% { transform: scale(0.9); opacity: 0.85; }
  70% { opacity: 0; }
  100% { transform: scale(1.42); opacity: 0; }
}
.tpath__earth.is-live::before { animation: tpEarthInvite 1.6s ease-in-out infinite !important; }
.tpath__moon.is-live { pointer-events: auto; cursor: pointer; }
.tpath__moon.is-live::before { animation: tpEarthInvite 1.6s ease-in-out infinite !important; }
@keyframes tpEarthInvite { 0%, 100% { opacity: 0.6; transform: scale(1); } 50% { opacity: 1; transform: scale(1.16); } }

/* ── the rocket traveller (small connector; hidden until launch) ── */
.tpath__smoke { position: absolute; inset: 0; z-index: 3; pointer-events: none; overflow: visible; }
.tpath__rocket {
  position: absolute;
  height: 6.5cqh;
  aspect-ratio: 600 / 424; /* rocket.webp's native proportions */
  z-index: 4;
  opacity: 0;
  pointer-events: none;
  will-change: transform, opacity, left, top;
}
.tpath__rocket img {
  width: 100%; height: 100%; object-fit: contain; display: block;
  filter: drop-shadow(0 0.4cqh 0.9cqh rgba(0, 0, 0, 0.45));
}
/* engine vibration — subtle while revving, stronger while flying */
.tpath__rocket.is-vibrating img { animation: tpShake 0.09s linear infinite; }
.tpath__rocket.is-thrust img { animation: tpThrust 0.055s linear infinite; }
@keyframes tpShake {
  0% { transform: translate(0.2cqh, -0.14cqh); }
  25% { transform: translate(-0.18cqh, 0.18cqh); }
  50% { transform: translate(0.18cqh, 0.2cqh); }
  75% { transform: translate(-0.2cqh, -0.12cqh); }
  100% { transform: translate(0.14cqh, 0.2cqh); }
}
@keyframes tpThrust {
  0% { transform: translate(0.46cqh, -0.34cqh); }
  20% { transform: translate(-0.42cqh, 0.42cqh); }
  40% { transform: translate(0.4cqh, 0.44cqh); }
  60% { transform: translate(-0.48cqh, -0.3cqh); }
  80% { transform: translate(0.36cqh, 0.48cqh); }
  100% { transform: translate(-0.4cqh, -0.42cqh); }
}

/* ── planets ── */
.tpath__planet {
  position: absolute;
  translate: calc(-50% + var(--mx, 0px)) calc(-50% + var(--my, 0px));
  transition: translate 0.3s ease-out;
  aspect-ratio: 700 / 495;
  display: grid;
  place-items: center;
  animation: tpPlanetIn 0.6s ease-out both;
}
.tpath__planet img {
  width: 100%; height: 100%; object-fit: contain; display: block;
  filter: drop-shadow(0 0.6cqh 1.4cqh rgba(0, 0, 0, 0.4));
  animation: tpFloat 6.5s ease-in-out infinite;
  will-change: transform;
}
@keyframes tpFloat { 0%, 100% { transform: translateY(-1.1%); } 50% { transform: translateY(1.1%); } }
@keyframes tpPlanetIn {
  0% { opacity: 0; transform: scale(0.88); }
  100% { opacity: 1; transform: scale(1); }
}
.tpath__planet::before { content: ''; position: absolute; inset: -7%; border-radius: 50%; z-index: -1; }
.tpath__earth { height: 24cqh; animation-delay: 0.1s; }
.tpath__earth::before { background: radial-gradient(circle, rgba(90, 150, 255, 0.4), transparent 66%); animation: tpBreathe 6.5s ease-in-out infinite; }
.tpath__moon { height: 30cqh; animation-delay: 0.45s; }
.tpath__moon img { animation-duration: 8s; }
.tpath__moon::before { background: radial-gradient(circle, rgba(255, 206, 120, 0.3), transparent 62%); animation: tpBreathe 8s ease-in-out infinite; }
/* Saturn locked until the rocket arrives — dim it + show a lock (matches Mars/Jupiter) */
.tpath__moon.is-locked img { filter: grayscale(0.9) brightness(0.5) drop-shadow(0 0.6cqh 1.4cqh rgba(0, 0, 0, 0.4)); }
.tpath__moon.is-locked::before { opacity: 0.25; }
@keyframes tpBreathe { 0%, 100% { opacity: 0.65; transform: scale(1); } 50% { opacity: 0.95; transform: scale(1.06); } }

.tpath__finish {
  position: absolute;
  left: 50%; top: 52%;
  transform: translate(-50%, -50%);
  font-weight: 800;
  font-style: italic;
  font-size: max(10px, 3cqh);
  letter-spacing: 0.4px;
  color: #1b3c78;
  text-shadow: 0 0.12cqh 0 rgba(255, 255, 255, 0.5);
  white-space: nowrap;
}

/* "Start" centered on Earth (like FINISH on Saturn) */
.tpath__start {
  position: absolute;
  left: 50%; top: 52%;
  transform: translate(-50%, -50%);
  font-weight: 800;
  font-style: italic;
  font-size: max(10px, 3cqh);
  letter-spacing: 0.4px;
  color: #ffffff;
  text-shadow: 0 0 0.5cqh rgba(0, 0, 0, 0.78), 0 0.15cqh 0.25cqh rgba(0, 0, 0, 0.6);
  white-space: nowrap;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .tpath__node,
  .tpath__node.is-live::after,
  .tpath__planet,
  .tpath__planet img,
  .tpath__planet::before { animation: none !important; }
  .tpath__node { transform: none; }
  .tpath__planet { opacity: 1; transform: none; }
}
</style>
