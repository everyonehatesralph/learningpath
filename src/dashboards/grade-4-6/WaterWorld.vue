<template>
  <!--
    WaterWorld — the living water ecosystem under the Grade 4-6 learning path.
    A GPU water surface (OGL + GLSL: layered waves, caustics, sun/moon glint,
    tap ripples, cursor wake, night bioluminescence) plus a DOM critter layer
    (fish that flee the cursor, koi, dragonflies by day, fireflies by night,
    drifting lily pads / leaves / petals). Day↔night follows the sky engine.
    Background ONLY — it owns no layout and never touches the path or nodes.
  -->
  <div ref="rootEl" class="ww" aria-hidden="true">
    <div ref="glEl" class="ww-gl"></div>

    <!-- drifting flora (CSS-animated, seeded) -->
    <div class="ww-critters">
      <div v-for="(f, i) in flora" :key="'fl' + i" class="ww-drift" :style="f.style">
        <svg v-if="f.kind === 'pad'" viewBox="0 0 60 40"><ellipse cx="30" cy="20" rx="27" ry="16" fill="#2F7D46" /><path d="M30,20 L57,12 A27,16 0 0 0 53,8 Z" fill="#266B3A" /><ellipse cx="24" cy="15" rx="12" ry="6" fill="#3F9B58" opacity="0.7" /></svg>
        <svg v-else-if="f.kind === 'leaf'" viewBox="0 0 40 24"><path d="M3,14 Q14,2 36,8 Q26,22 3,14 Z" fill="#7FB069" /><path d="M6,13.5 Q20,9 33,9" stroke="#5C8D4E" stroke-width="1.6" fill="none" /></svg>
        <svg v-else viewBox="0 0 20 20"><path d="M10,2 Q16,8 10,18 Q4,8 10,2 Z" fill="#F4A8C0" /></svg>
      </div>

      <!-- fish (positions driven by the steering loop) -->
      <div v-for="(f, i) in fishes" :key="'fs' + i" class="ww-fish" :ref="(el) => (fishEls[i] = el)">
        <svg :width="f.size" :height="f.size * 0.5" viewBox="0 0 60 30">
          <path d="M6,15 L18,6 L18,24 Z" :fill="f.tail" />
          <ellipse cx="34" cy="15" rx="19" ry="10" :fill="f.body" />
          <path v-if="f.koi" d="M28,7 Q38,9 42,15 Q38,21 28,23 Q34,15 28,7 Z" :fill="f.tail" opacity="0.85" />
          <circle cx="45" cy="13" r="2" fill="#15222e" />
        </svg>
      </div>

      <!-- dragonflies by day · fireflies by night -->
      <div v-for="(d, i) in dragonflies" :key="'dg' + i" class="ww-dragon" :style="{ ...d, opacity: night < 0.45 ? 1 : 0 }">
        <svg width="30" height="14" viewBox="0 0 30 14">
          <ellipse cx="9" cy="7" rx="2.4" ry="1.6" fill="#2E6E8E" />
          <rect x="10" y="6" width="16" height="2" rx="1" fill="#2E6E8E" />
          <ellipse class="wing" cx="11" cy="3.4" rx="7" ry="2.2" fill="#BFE6F4" opacity="0.75" />
          <ellipse class="wing w2" cx="11" cy="10.6" rx="7" ry="2.2" fill="#BFE6F4" opacity="0.75" />
        </svg>
      </div>
      <i v-for="(ff, i) in fireflies" :key="'ff' + i" class="ww-fly" :style="{ ...ff, opacity: night > 0.55 ? 1 : 0 }"></i>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, watchEffect, onMounted, onBeforeUnmount } from 'vue'
import { Renderer, Program, Mesh, Triangle } from 'ogl'
import { useSkyTime } from '../../shared/heaven/useSkyTime'
import { useSkyColors } from '../../shared/heaven/useSkyColors'
import { usePerformance } from '../../shared/composables/usePerformance.js'

const props = defineProps({ previewHour: { default: null } })

/* ── sky → water lighting ── */
const { fractionalHour, sunPosition, moonPosition, setPreviewHour } = useSkyTime({ previewHour: props.previewHour })
watch(() => props.previewHour, (h) => setPreviewHour(h ?? null))
const { colors } = useSkyColors(fractionalHour)
const night = computed(() => colors.value?.nightAmount ?? 0)

const { lite } = usePerformance()
const prefersReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
// Lite mode only lowers resolution / fish count — the water KEEPS moving.
// Only the OS "reduce motion" preference freezes the surface.
const calm = computed(() => prefersReduce)

/* ── helpers ── */
function hex01(hex, fallback = [0, 0.2, 0.3]) {
  if (!hex) return fallback
  const h = hex.replace('#', '')
  if (h.length < 6) return fallback
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s]

/* ── GLSL water ── */
const vertex = /* glsl */ `
attribute vec2 uv; attribute vec2 position; varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }
`
const fragment = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec3 uRes; uniform float uNight;
uniform vec3 uShallow; uniform vec3 uDeep; uniform vec3 uSkyRef; uniform vec3 uGlint;
uniform vec2 uLight;                 /* glint source: x across, y altitude 0..1 */
uniform vec2 uMouse; uniform float uMouseOn;
uniform vec4 uRip[10];               /* x, y, startTime, strength */
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.; float a = .55;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.07 + 17.3; a *= .5; }
  return v;
}
float surf(vec2 p, float t) {
  return fbm(p * 4.0 + vec2(t * .10, t * .065)) + .5 * fbm(p * 7.6 - vec2(t * .13, t * .045));
}

void main() {
  vec2 uv = vUv;
  vec2 p = vec2(uv.x * uRes.z, uv.y);
  float t = uTime;

  /* surface height + normal (finite difference) */
  float h = surf(p, t);
  float e = .015;
  vec2 n = vec2(h - surf(p + vec2(e, 0.), t), h - surf(p + vec2(0., e), t)) * 4.0;

  /* expanding tap ripples → ring highlight + normal push */
  float ring = 0.;
  for (int i = 0; i < 10; i++) {
    vec4 r = uRip[i];
    if (r.w <= 0.) continue;
    float age = t - r.z;
    if (age < 0. || age > 1.9) continue;
    vec2 d = (uv - r.xy) * vec2(uRes.z, 1.);
    float dist = length(d);
    float band = exp(-pow((dist - age * .30) * 24., 2.));
    float fade = (1. - age / 1.9) * r.w;
    ring += band * fade;
    n += (d / max(dist, 1e-4)) * band * fade * 1.6;
  }

  /* cursor wake */
  vec2 md = (uv - uMouse) * vec2(uRes.z, 1.);
  float mdist = length(md);
  float wake = uMouseOn * exp(-mdist * 30.);
  n += (md / max(mdist, 1e-4)) * wake * (0.8 + 0.3 * sin(t * 6.));

  /* CARTOON WATER: flat banded tones whose edges wobble with the waves */
  float depth = clamp(.35 + .5 * fbm(p * 1.9 + 7.) + .25 * uv.y, 0., 1.);
  depth += n.y * .10;
  float dq = floor(depth * 3.0) / 3.0; /* three flat tone bands */
  vec3 col = mix(uShallow, uDeep, dq);

  /* big soft light blobs (cel-shaded caustics) — gentle, low-contrast */
  float cb = smoothstep(.52, .76, noise(p * 4.5 + vec2(t * .18, -t * .12)));
  col = mix(col, mix(uShallow, vec3(1.), .16), cb * .15 * (1. - uNight * .6));

  /* soft pale wave strokes riding the surface (kept easy on the eyes) */
  float capBand = smoothstep(.54, .65, h) * smoothstep(.77, .60, h);
  col += vec3(.9, .96, 1.) * capBand * .12;

  /* flat sky tint */
  col = mix(col, uSkyRef, clamp(.18 + n.y * .5, 0., 1.) * .22);

  /* sun / moon glint path (blobby cartoon sparkle) */
  float gx = exp(-pow((uv.x - uLight.x) * 2.6, 2.));
  float sparkle = smoothstep(.6, .8, noise(p * 14. + vec2(0., t * .8)));
  col += uGlint * gx * sparkle * .15 * (.25 + .75 * uLight.y);

  /* ripple rings: bold clean white */
  col += vec3(1.) * ring * .55;
  col += uSkyRef * wake * .4;

  /* bioluminescent night sparkles */
  float bio = step(.986, noise(p * 42. + floor(t * 1.6) * 11.));
  col += uNight * bio * vec3(.18, .85, .78) * .75;

  /* gentle vignette so the path pops */
  float vig = smoothstep(1.25, .45, length(uv - vec2(.5, .45)));
  col *= .82 + .18 * vig;

  gl_FragColor = vec4(col, 1.);
}
`

/* ── critters: fish steering, flora drift, dragonflies, fireflies ── */
const rootEl = ref(null)
const glEl = ref(null)
const fishEls = ref([])

const FISH_N = computed(() => (lite.value ? 3 : 7))
function makeFish(i) {
  const koi = i < 2
  const palette = koi
    ? [{ body: '#F2EDE4', tail: '#E8743D' }, { body: '#F4B860', tail: '#D95B2E' }]
    : [{ body: '#5BC4D8', tail: '#3E98AC' }, { body: '#F4C95D', tail: '#D9A03E' }, { body: '#8FB7E8', tail: '#6A92C4' }]
  const c = palette[i % palette.length]
  return {
    koi, body: c.body, tail: c.tail,
    size: koi ? 46 : 26 + (i % 3) * 4,
    x: 8 + Math.random() * 84, y: 12 + Math.random() * 76,
    a: Math.random() * Math.PI * 2,
    speed: koi ? 1.6 : 2.6 + Math.random() * 1.4, // %/s
    seed: Math.random() * 100,
  }
}
const fishes = ref(Array.from({ length: 7 }, (_, i) => makeFish(i)))
watch(FISH_N, (n) => { fishes.value = Array.from({ length: n }, (_, i) => makeFish(i)) })

const rand = (a, b) => a + Math.random() * (b - a)
const flora = Array.from({ length: 9 }, (_, i) => {
  const kind = i < 3 ? 'pad' : i < 7 ? 'leaf' : 'petal'
  return {
    kind,
    style: {
      left: rand(3, 92) + '%', top: rand(6, 90) + '%',
      width: (kind === 'pad' ? rand(34, 52) : kind === 'leaf' ? rand(20, 30) : rand(10, 14)) + 'px',
      animationDuration: rand(7, 14) + 's, ' + rand(24, 44) + 's',
      animationDelay: -rand(0, 20) + 's, ' + -rand(0, 30) + 's',
    },
  }
})
const dragonflies = Array.from({ length: 2 }, () => ({
  left: rand(12, 80) + '%', top: rand(10, 42) + '%',
  animationDuration: rand(11, 16) + 's', animationDelay: -rand(0, 12) + 's',
}))
const fireflies = Array.from({ length: 9 }, () => ({
  left: rand(4, 94) + '%', top: rand(6, 80) + '%',
  animationDuration: rand(4, 8) + 's', animationDelay: -rand(0, 8) + 's',
}))

/* ── ripple ring buffer + public API ── */
const RIP_N = 10
const ripData = new Float32Array(RIP_N * 4)
let ripIdx = 0
let nowS = 0
function addRipple(nx, ny, strength = 0.5) {
  const o = ripIdx * 4
  ripData[o] = nx; ripData[o + 1] = ny; ripData[o + 2] = nowS; ripData[o + 3] = strength
  ripIdx = (ripIdx + 1) % RIP_N
}
/** big splash (node hover / unlock celebrations) — nx/ny in 0..1, y from top */
function splash(nx, ny) {
  addRipple(nx, 1 - ny, 1)
  setTimeout(() => addRipple(nx, 1 - ny, 0.65), 130)
}
/** cursor position in 0..1 (y from top) — drives wake + fish avoidance */
const mouse = { x: 0.5, y: 0.5, on: 0 }
let lastTrail = 0
function pointer(nx, ny, active = true) {
  mouse.x = nx; mouse.y = ny; mouse.on = active ? 1 : 0
  if (active && nowS - lastTrail > 0.16) { lastTrail = nowS; addRipple(nx, 1 - ny, 0.3) }
}
defineExpose({ splash, pointer })

/* ── GL + animation loop ── */
let dispose = null
onMounted(() => {
  const ctn = glEl.value
  if (!ctn) return
  const renderer = new Renderer({ dpr: lite.value ? 0.6 : Math.min(window.devicePixelRatio || 1, 1.6), alpha: false })
  const gl = renderer.gl
  const program = new Program(gl, {
    vertex, fragment,
    uniforms: {
      uTime: { value: 0 },
      uRes: { value: [1, 1, 1] },
      uNight: { value: 0 },
      uShallow: { value: [0.16, 0.55, 0.6] },
      uDeep: { value: [0.02, 0.2, 0.32] },
      uSkyRef: { value: [0.5, 0.75, 0.9] },
      uGlint: { value: [1, 0.85, 0.55] },
      uLight: { value: [0.5, 0.8] },
      uMouse: { value: [0.5, 0.5] },
      uMouseOn: { value: 0 },
      uRip: { value: ripData },
    },
  })
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
  ctn.appendChild(gl.canvas)

  function resize() {
    renderer.setSize(ctn.offsetWidth, ctn.offsetHeight)
    program.uniforms.uRes.value = [gl.canvas.width, gl.canvas.height, ctn.offsetWidth / Math.max(1, ctn.offsetHeight)]
  }
  const ro = new ResizeObserver(resize)
  ro.observe(ctn)
  resize()

  // sky-driven palette (re-runs whenever the hour / theme changes)
  const stopPalette = watchEffect(() => {
    const c = colors.value
    if (!c) return
    const nt = night.value
    const TEAL = [0.18, 0.62, 0.66]
    const DEEPB = [0.03, 0.23, 0.36]
    let shallow = mix3(TEAL, hex01(c.skyLower), 0.3)
    let deep = mix3(DEEPB, hex01(c.skyTop), 0.22)
    shallow = scale3(shallow, 1 - nt * 0.62)
    deep = scale3(deep, 1 - nt * 0.55)
    program.uniforms.uShallow.value = shallow
    program.uniforms.uDeep.value = deep
    program.uniforms.uSkyRef.value = hex01(c.skyMid)
    program.uniforms.uGlint.value = nt > 0.5 ? [0.78, 0.86, 1.0] : hex01(c.sunGlow, [1, 0.85, 0.55])
    program.uniforms.uNight.value = nt
    const light = nt > 0.5 ? moonPosition.value : sunPosition.value
    program.uniforms.uLight.value = [light.x / 100, Math.max(0.12, light.altitude)]
  })

  /* fish steering + render, one shared rAF */
  let raf = 0
  let last = performance.now()
  const frame = (now) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    nowS = now / 1000
    program.uniforms.uTime.value = nowS
    program.uniforms.uMouse.value = [mouse.x, 1 - mouse.y]
    program.uniforms.uMouseOn.value += ((mouse.on ? 1 : 0) - program.uniforms.uMouseOn.value) * 0.08

    const rect = ctn.getBoundingClientRect()
    for (let i = 0; i < fishes.value.length; i++) {
      const f = fishes.value[i]
      const el = fishEls.value[i]
      if (!el) continue
      // wander + cursor flee
      f.a += Math.sin(nowS * 0.6 + f.seed) * 0.9 * dt
      const dxm = f.x / 100 - mouse.x
      const dym = f.y / 100 - mouse.y
      const dm = Math.hypot(dxm * (rect.width / rect.height), dym)
      let sp = f.speed
      if (mouse.on && dm < 0.17) { f.a = Math.atan2(dym, dxm); sp = f.speed * 3.2 }
      f.x += Math.cos(f.a) * sp * dt * 1.6
      f.y += Math.sin(f.a) * sp * dt
      // soft bounds
      if (f.x < 3) { f.x = 3; f.a = Math.PI - f.a }
      if (f.x > 95) { f.x = 95; f.a = Math.PI - f.a }
      if (f.y < 6) { f.y = 6; f.a = -f.a }
      if (f.y > 92) { f.y = 92; f.a = -f.a }
      const px = (f.x / 100) * rect.width
      const py = (f.y / 100) * rect.height + Math.sin(nowS * 1.4 + f.seed) * 3
      const facing = Math.cos(f.a) >= 0 ? 1 : -1
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) scaleX(${facing}) rotate(${(Math.sin(f.a) * 12 * facing).toFixed(1)}deg)`
    }

    renderer.render({ scene: mesh })
    // reduced motion: paint a handful of frames so the scene settles, then hold
    if (calm.value && nowS - calmStart > 0.4) cancelAnimationFrame(raf)
  }
  const calmStart = performance.now() / 1000
  raf = requestAnimationFrame(frame)

  dispose = () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    stopPalette()
    if (gl.canvas.parentElement === ctn) ctn.removeChild(gl.canvas)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
})
onBeforeUnmount(() => dispose?.())
</script>

<style scoped>
.ww { position: absolute; inset: 0; overflow: hidden; background: #0a1825; }
.ww-gl, .ww-gl :deep(canvas) { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }

.ww-critters { position: absolute; inset: 0; pointer-events: none; }

.ww-fish { position: absolute; left: 0; top: 0; will-change: transform; opacity: 0.92; filter: drop-shadow(0 2px 3px rgba(0, 10, 20, 0.35)); }

.ww-drift { position: absolute; translate: -50% -50%; animation-name: wwBob, wwDrift; animation-timing-function: ease-in-out, ease-in-out; animation-iteration-count: infinite, infinite; animation-direction: alternate, alternate; }
.ww-drift svg { display: block; width: 100%; height: auto; filter: drop-shadow(0 2px 2px rgba(0, 10, 20, 0.3)); }
@keyframes wwBob { from { transform: translateY(-3px) rotate(-3deg); } to { transform: translateY(3px) rotate(3deg); } }
@keyframes wwDrift { from { margin-left: -18px; } to { margin-left: 18px; } }

.ww-dragon { position: absolute; animation: wwDragon linear infinite; transition: opacity 1.2s ease; }
.ww-dragon .wing { transform-box: fill-box; transform-origin: 60% 100%; animation: wwWing 0.12s linear infinite alternate; }
.ww-dragon .w2 { transform-origin: 60% 0%; }
@keyframes wwWing { from { transform: scaleY(0.5); } to { transform: scaleY(1.1); } }
@keyframes wwDragon {
  0% { transform: translate(0, 0) scaleX(1); } 24% { transform: translate(140px, -34px) scaleX(1); }
  26% { transform: translate(150px, -36px) scaleX(-1); } 49% { transform: translate(30px, 22px) scaleX(-1); }
  51% { transform: translate(22px, 24px) scaleX(1); } 74% { transform: translate(180px, 8px) scaleX(1); }
  76% { transform: translate(186px, 6px) scaleX(-1); } 100% { transform: translate(0, 0) scaleX(-1); }
}

.ww-fly { position: absolute; width: 5px; height: 5px; border-radius: 50%; background: #ffe9a3;
  box-shadow: 0 0 8px 2px rgba(255, 233, 163, 0.8); transition: opacity 1.2s ease;
  animation: wwFly ease-in-out infinite; }
@keyframes wwFly {
  0%, 100% { transform: translate(0, 0); opacity: 0.1; }
  30% { transform: translate(16px, -14px); opacity: 1; }
  55% { transform: translate(-8px, -26px); opacity: 0.35; }
  80% { transform: translate(-20px, -6px); opacity: 0.95; }
}

@media (prefers-reduced-motion: reduce) {
  .ww-drift, .ww-dragon, .ww-dragon .wing, .ww-fly { animation: none; }
}
</style>
