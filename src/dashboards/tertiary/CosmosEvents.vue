<template>
  <!--
    CosmosEvents — "common happenings out in space", drawn on a transparent canvas
    ABOVE the star field but BELOW the nodes/planets (z-index 1, like Meteors.vue,
    which already handles shooting stars). This adds the complementary phenomena:
      • a slow comet with a glowing tail     • drifting, tumbling asteroids
      • a blinking satellite pass            • a distant supernova / star flare
    Each runs on its own slow random cadence so the sky feels eventful, never busy.
    One shared rAF; honours Lite mode + reduced motion.
  -->
  <canvas ref="cv" class="cosmosfx" aria-hidden="true"></canvas>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { usePerformance } from '../../shared/composables/usePerformance.js'

const { lite, reduced } = usePerformance()
const prefersReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const calm = prefersReduce || reduced.value

const cv = ref(null)
let raf = 0, ctx = null, ro = null
let W = 0, H = 0, U = 1 // U = responsive unit (min dimension / 100)
let last = 0

const rand = (a, b) => a + Math.random() * (b - a)
const chance = (p) => Math.random() < p

// ── event pools + spawn timers (first ones come early so the sky reads as alive) ─
let asteroids = [], novas = [], comet = null, sat = null
let tComet = 7, tSat = 11, tNova = 6

function reset() {
  asteroids = []; novas = []; comet = null; sat = null
  const N = lite.value ? 1 : 3
  for (let i = 0; i < N; i++) asteroids.push(makeAsteroid(true))
}

// ── factories ───────────────────────────────────────────────────────────────
function makeAsteroid(spread) {
  const verts = []
  const n = 7 + (Math.random() * 4 | 0)
  const r = rand(1.0, 2.4) * U
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rr = r * rand(0.7, 1.15); verts.push([Math.cos(a) * rr, Math.sin(a) * rr]) }
  const dir = chance(0.5) ? 1 : -1
  return {
    x: spread ? rand(0, W) : (dir > 0 ? -3 * U : W + 3 * U),
    y: rand(H * 0.06, H * 0.92),
    vx: dir * rand(0.012, 0.03) * W, vy: rand(-0.004, 0.004) * H,
    rot: rand(0, 6.28), vrot: rand(-0.5, 0.5), verts, r,
  }
}
function makeComet() {
  const right = chance(0.5)
  const sp = rand(0.05, 0.085) * Math.hypot(W, H)
  const ang = right ? rand(0.12, 0.32) : Math.PI - rand(0.12, 0.32)
  return {
    x: right ? -6 * U : W + 6 * U, y: rand(H * 0.12, H * 0.5),
    vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: rand(2.2, 3.2) * U,
  }
}
function makeSat() {
  const right = chance(0.5)
  const sp = rand(0.05, 0.08) * W
  return {
    x: right ? -4 * U : W + 4 * U, y: rand(H * 0.1, H * 0.85),
    vx: (right ? 1 : -1) * sp, vy: rand(-0.01, 0.01) * H, t: 0,
  }
}
function makeNova() {
  return { x: rand(W * 0.1, W * 0.9), y: rand(H * 0.08, H * 0.7), life: 0, max: rand(2.2, 3.2), maxR: rand(7, 12) * U }
}

// ── draw helpers ──────────────────────────────────────────────────────────────
function drawAsteroid(a) {
  ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.rot)
  ctx.beginPath(); a.verts.forEach((v, i) => (i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]))); ctx.closePath()
  ctx.fillStyle = '#5d574f'; ctx.fill()
  ctx.strokeStyle = 'rgba(150,142,130,0.6)'; ctx.lineWidth = 0.18 * U; ctx.stroke()
  ctx.beginPath(); ctx.arc(-a.r * 0.3, -a.r * 0.3, a.r * 0.35, 0, 6.28)
  ctx.fillStyle = 'rgba(190,182,168,0.35)'; ctx.fill()
  ctx.restore()
}
function drawComet(c) {
  const m = Math.hypot(c.vx, c.vy)
  const ux = c.vx / m, uy = c.vy / m
  const tail = 30 * U
  // soft, wispy tail: overlapping faded gradient stamps from head → back,
  // widest/brightest near the head and tapering to nothing (no hard wedge)
  for (let i = 26; i >= 1; i--) {
    const t = i / 26
    const x = c.x - ux * tail * t
    const y = c.y - uy * tail * t
    const rr = c.r * (1.0 - t * 0.78) * 1.9       // taper toward the tail
    const a = (1 - t) * (1 - t) * 0.22            // fade out along the tail
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr)
    g.addColorStop(0, `rgba(206,230,255,${a})`)
    g.addColorStop(1, 'rgba(150,190,255,0)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.28); ctx.fill()
  }
  // glowing coma + bright core
  const hg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 2.4)
  hg.addColorStop(0, 'rgba(240,250,255,0.95)'); hg.addColorStop(0.35, 'rgba(180,212,255,0.5)'); hg.addColorStop(1, 'rgba(140,180,255,0)')
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 2.4, 0, 6.28); ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.55, 0, 6.28); ctx.fill()
}
function drawSat(s) {
  ctx.save(); ctx.translate(s.x, s.y)
  ctx.fillStyle = '#aab4c2'; ctx.fillRect(-0.9 * U, -0.6 * U, 1.8 * U, 1.2 * U)
  ctx.fillStyle = '#2f4a6b'
  ctx.fillRect(-3.4 * U, -0.5 * U, 2.2 * U, 1.0 * U); ctx.fillRect(1.2 * U, -0.5 * U, 2.2 * U, 1.0 * U)
  const blink = 0.5 + 0.5 * Math.sin(s.t * 8)
  ctx.fillStyle = `rgba(255,205,120,${0.3 + 0.7 * blink})`
  ctx.beginPath(); ctx.arc(0, -0.95 * U, 0.4 * U, 0, 6.28); ctx.fill()
  ctx.restore()
}
function drawNova(n) {
  const k = n.life / n.max
  const grow = Math.min(1, k * 2.2)
  const fade = Math.max(0, 1 - k)
  const r = n.maxR * grow
  const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r)
  g.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`)
  g.addColorStop(0.3, `rgba(190,215,255,${0.5 * fade})`)
  g.addColorStop(1, 'rgba(150,190,255,0)')
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.28); ctx.fill()
  ctx.strokeStyle = `rgba(255,250,235,${0.7 * fade})`; ctx.lineWidth = 0.3 * U; ctx.lineCap = 'round'
  const sp = r * 1.5
  ctx.beginPath()
  ctx.moveTo(n.x - sp, n.y); ctx.lineTo(n.x + sp, n.y)
  ctx.moveTo(n.x, n.y - sp); ctx.lineTo(n.x, n.y + sp); ctx.stroke()
}

// ── main loop ─────────────────────────────────────────────────────────────────
function step(dt) {
  tComet -= dt; tSat -= dt; tNova -= dt
  if (!comet && tComet <= 0) { comet = makeComet(); tComet = rand(24, 46) }
  if (!sat && tSat <= 0) { sat = makeSat(); tSat = rand(28, 55) }
  if (tNova <= 0) { novas.push(makeNova()); tNova = rand(16, 34) }

  for (const a of asteroids) { a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vrot * dt }
  asteroids = asteroids.filter((a) => a.x > -6 * U && a.x < W + 6 * U)
  while (asteroids.length < (lite.value ? 1 : 3)) asteroids.push(makeAsteroid(false))
  if (comet) { comet.x += comet.vx * dt; comet.y += comet.vy * dt; if (comet.x < -10 * U || comet.x > W + 10 * U) comet = null }
  if (sat) { sat.x += sat.vx * dt; sat.y += sat.vy * dt; sat.t += dt; if (sat.x < -6 * U || sat.x > W + 6 * U) sat = null }
  for (const n of novas) n.life += dt
  novas = novas.filter((n) => n.life < n.max)

  ctx.clearRect(0, 0, W, H)
  for (const a of asteroids) drawAsteroid(a)
  if (comet) drawComet(comet)
  for (const n of novas) drawNova(n)
  if (sat) drawSat(sat)
}

onMounted(() => {
  const el = cv.value
  if (!el) return
  ctx = el.getContext('2d')
  const dpr = Math.min(window.devicePixelRatio || 1, lite.value ? 1 : 1.5)
  function resize() {
    W = el.clientWidth; H = el.clientHeight; U = Math.min(W, H) / 100
    el.width = Math.round(W * dpr); el.height = Math.round(H * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  ro = new ResizeObserver(resize); ro.observe(el); resize()
  reset()

  if (calm) {
    // static rich frame: a couple of asteroids + a frozen comet, no motion
    comet = makeComet(); comet.x = W * 0.6; comet.y = H * 0.3
    ctx.clearRect(0, 0, W, H)
    for (const a of asteroids) drawAsteroid(a)
    drawComet(comet)
    return
  }
  last = performance.now()
  const frame = (now) => { raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt) }
  raf = requestAnimationFrame(frame)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect() })
</script>

<style scoped>
.cosmosfx { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; z-index: 1; }
</style>
