<template>
  <!--
    SmokeLayer — a parallax band of soft drifting smoke/haze, a drop-in
    replacement for CloudLayer (same prop interface). Instead of solid cartoon
    cumulus it renders heavily-blurred, low-opacity radial puffs that drift
    sideways and gently waft, reading as smoke rather than clouds. Colour tracks
    day↔night (light grey by day → dark smoky grey at night).
  -->
  <div class="smoke-layer" :style="{ top: top + '%', opacity, filter: blur ? `blur(${blur}px)` : 'none' }" aria-hidden="true">
    <div
      class="smoke-track"
      :class="{ 'is-paused': sky.reduceMotion || sky.paused }"
      :style="{ animationDuration: speed + 's', animationDirection: reverse ? 'reverse' : 'normal' }"
    >
      <!-- two identical sets → seamless infinite loop -->
      <div class="smoke-set" v-for="set in 2" :key="set">
        <i v-for="(p, i) in puffs" :key="i" class="puff" :class="{ 'is-paused': sky.reduceMotion || sky.paused }" :style="puffStyle(p)"></i>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// Same interface as CloudLayer so HeavenBackground can swap them 1:1.
const props = defineProps<{
  sky: any
  top?: number
  speed?: number
  scale?: number
  opacity?: number
  count?: number
  seed?: number
  blur?: number
  reverse?: boolean
}>()

const top = computed(() => props.top ?? 14)
const speed = computed(() => props.speed ?? 90)
const scale = computed(() => props.scale ?? 1)
const opacity = computed(() => props.opacity ?? 0.9)
const blur = computed(() => props.blur ?? 0)
const reverse = computed(() => props.reverse ?? false)

// smoke colour: medium grey by day (reads on the bright sky) → paler smoky grey
// at night (reads on the dark sky), so it stays visible across the day/night cycle
const smokeRGB = computed(() => {
  const n = Math.max(0, Math.min(1, props.sky?.nightAmount ?? 0))
  const mix = (a: number, b: number) => Math.round(a + (b - a) * n)
  return `${mix(118, 150)}, ${mix(126, 160)}, ${mix(140, 182)}`
})

function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 0xffffffff)
}
// big, very-soft, low-opacity blobs that overlap heavily — the layer-level blur
// (passed from HeavenBackground) then fuses them into one continuous smoke mass
const puffs = computed(() => {
  const r = rng((props.seed ?? 3) * 2654435761)
  const n = (props.count ?? 5) * 4
  return Array.from({ length: n }, () => ({
    x: r() * 105 - 2,
    y: r() * 80 - 16,
    w: (20 + r() * 30) * scale.value,
    h: (13 + r() * 18) * scale.value,
    a: +(0.05 + r() * 0.11).toFixed(3),
    b: +(2 + r() * 4).toFixed(1),
    dur: +(12 + r() * 11).toFixed(1),
    delay: +(-r() * 18).toFixed(1),
  }))
})
function puffStyle(p: any) {
  const c = smokeRGB.value
  return {
    left: p.x + '%',
    top: p.y + 'px',
    width: p.w + 'cqw',
    height: p.h + 'cqw',
    // gradual 3-stop falloff → no visible edge; overlap + layer blur = smooth smoke
    background: `radial-gradient(58% 54% at 50% 47%, rgba(${c}, ${p.a}) 0%, rgba(${c}, ${(p.a * 0.5).toFixed(3)}) 42%, rgba(${c}, 0) 78%)`,
    filter: `blur(${p.b}px)`,
    animationDuration: p.dur + 's',
    animationDelay: p.delay + 's',
  }
}
</script>

<style scoped>
.smoke-layer { position: absolute; left: 0; right: 0; height: 46%; pointer-events: none; transition: opacity 1.5s ease; will-change: filter; }
.smoke-track {
  position: absolute; inset: 0; width: 200%;
  animation-name: smokeDrift; animation-timing-function: linear; animation-iteration-count: infinite; will-change: transform;
}
.smoke-track.is-paused { animation-play-state: paused; }
.smoke-set { position: absolute; top: 0; width: 50%; height: 100%; }
.smoke-set:nth-child(2) { left: 50%; }
.puff {
  position: absolute; border-radius: 50%;
  animation-name: waft; animation-timing-function: ease-in-out; animation-iteration-count: infinite; animation-direction: alternate;
}
.puff.is-paused { animation-play-state: paused; }

@keyframes smokeDrift { from { transform: translateX(0); } to { transform: translateX(-50%); } }
/* slow organic billow — drift up, swell and gently turn */
@keyframes waft { from { transform: translateY(6px) scale(0.95) rotate(-2.5deg); } to { transform: translateY(-13px) scale(1.14) rotate(2.5deg); } }
@media (prefers-reduced-motion: reduce) { .smoke-track, .puff { animation: none; } }
</style>
