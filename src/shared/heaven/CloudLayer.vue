<template>
  <div class="cloud-layer" :style="{ top: top + '%', opacity, filter: blur ? `blur(${blur}px)` : 'none' }" aria-hidden="true">
    <div
      class="cloud-track"
      :class="{ 'is-paused': sky.reduceMotion || sky.paused }"
      :style="{ animationDuration: speed + 's', animationDirection: reverse ? 'reverse' : 'normal' }"
    >
      <!-- two identical sets → seamless infinite loop -->
      <div class="cloud-set" v-for="set in 2" :key="set">
        <svg
          v-for="(c, i) in clouds"
          :key="i"
          class="cloud"
          viewBox="0 0 270 156"
          :style="{ left: c.x + '%', top: c.y + 'px', width: c.scale * scale * 12 + 'cqw' }"
        >
          <!-- soft underside shadow grounds the cloud -->
          <ellipse cx="138" cy="140" rx="116" ry="15" :fill="sky.colors.cloudShade" opacity="0.22" />
          <!-- billowing cumulus: many overlapping lobes on a flat base -->
          <g :fill="sky.colors.cloud">
            <rect x="28" y="104" width="214" height="44" rx="22" />
            <ellipse cx="58" cy="112" rx="40" ry="32" />
            <ellipse cx="104" cy="86" rx="50" ry="44" />
            <ellipse cx="150" cy="72" rx="48" ry="48" />
            <ellipse cx="196" cy="92" rx="46" ry="40" />
            <ellipse cx="232" cy="114" rx="30" ry="26" />
            <ellipse cx="84" cy="118" rx="30" ry="24" />
          </g>
          <!-- sun-side highlight on the upper lobes (fades at night) -->
          <g :opacity="0.34 * (1 - sky.nightAmount)" fill="#ffffff">
            <ellipse cx="120" cy="60" rx="40" ry="20" />
            <ellipse cx="160" cy="54" rx="26" ry="16" />
          </g>
          <!-- gentle underside shade for volume -->
          <path :fill="sky.colors.cloudShade" opacity="0.30" d="M30,128 q60,22 132,16 q44,-4 80,-14 v18 q0,8 -8,8 H38 q-8,0 -8,-8 Z" />
          <!-- aurora wash: clouds catch the event's colour when one is active -->
          <ellipse v-if="auroraTint.opacity > 0" cx="148" cy="84" rx="100" ry="48" :fill="auroraTint.color" :opacity="auroraTint.opacity" style="mix-blend-mode: screen" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// One parallax band of soft cartoon clouds. Reused three times (background /
// mid / foreground) with different speed, scale, opacity and vertical band.
const props = defineProps<{
  sky: any
  top?: number       // vertical band (% of stage)
  speed?: number     // seconds for one full loop (bigger = slower)
  scale?: number     // base cloud size multiplier
  opacity?: number   // layer opacity
  count?: number     // clouds per set
  seed?: number
  blur?: number      // px (depth-of-field for far layers)
  reverse?: boolean
}>()

const top = computed(() => props.top ?? 14)
const speed = computed(() => props.speed ?? 90)
const scale = computed(() => props.scale ?? 1)
const opacity = computed(() => props.opacity ?? 0.9)
const blur = computed(() => props.blur ?? 0)
const reverse = computed(() => props.reverse ?? false)

// clouds catch a soft colour wash while an aurora event is active
const auroraTint = computed(() => {
  const a = props.sky?.aurora
  if (!a || !a.active) return { color: '#ffffff', opacity: 0 }
  return { color: a.cloudTint?.color ?? '#ffffff', opacity: (a.cloudTint?.strength ?? 0) * (a.envelope ?? 0) }
})

// procedural placement (stable per seed) — clouds spread across one set width
function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 0xffffffff)
}
const clouds = computed(() => {
  const r = rng((props.seed ?? 3) * 2654435761)
  const n = props.count ?? 5
  return Array.from({ length: n }, (_, i) => ({
    x: (i / n) * 100 + r() * (80 / n), // spread evenly with jitter
    y: r() * 60 - 20,
    scale: 0.7 + r() * 0.7,
  }))
})
</script>

<style scoped>
.cloud-layer {
  position: absolute;
  left: 0;
  right: 0;
  height: 40%;
  pointer-events: none;
  transition: opacity 1.5s ease;
}
.cloud-track {
  position: absolute;
  inset: 0;
  width: 200%;
  animation-name: drift;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  will-change: transform;
}
.cloud-track.is-paused { animation-play-state: paused; }
.cloud-set {
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
}
.cloud-set:nth-child(2) { left: 50%; }
.cloud {
  position: absolute;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 0.4cqw 0.6cqw rgba(40, 50, 90, 0.18));
}
.cloud g, .cloud ellipse, .cloud rect { transition: fill 1.5s ease; }

@keyframes drift {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .cloud-track { animation: none; }
}
</style>
