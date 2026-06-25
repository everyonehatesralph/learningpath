<template>
  <div class="stars" :class="{ 'is-still': sky.reduceMotion || sky.paused }" :style="{ opacity: sky.starOpacity }" aria-hidden="true">
    <span
      v-for="(s, i) in stars"
      :key="i"
      class="star"
      :class="{ 'star--glow': s.glow }"
      :style="{
        left: s.x + '%',
        top: s.y + '%',
        width: s.size + 'px',
        height: s.size + 'px',
        '--base': s.baseOpacity,
        animationDelay: s.delay + 's',
        animationDuration: s.duration + 's',
        background: sky.colors.star,
      }"
    ></span>
  </div>
</template>

<script setup lang="ts">
import { generateStars } from './useSkyAnimation'

// Procedurally generated star field. Fades in via `sky.starOpacity`; each star
// twinkles on its own random schedule (pure CSS opacity — compositor-friendly).
const props = defineProps<{ sky: any }>()
const stars = generateStars(props.sky?.starCount ?? 66)
</script>

<style scoped>
.stars {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 2s ease;
}
.star {
  position: absolute;
  border-radius: 50%;
  opacity: var(--base);
  animation-name: twinkle;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  will-change: opacity, transform;
}
.star--glow {
  box-shadow: 0 0 6px currentColor, 0 0 10px rgba(220, 230, 255, 0.6);
  filter: drop-shadow(0 0 3px rgba(220, 230, 255, 0.8));
}
@keyframes twinkle {
  0%, 100% { opacity: calc(var(--base) * 0.35); transform: scale(0.85); }
  50% { opacity: var(--base); transform: scale(1.1); }
}
.stars.is-still .star { animation: none; opacity: var(--base); }
@media (prefers-reduced-motion: reduce) {
  .star { animation: none; }
}
</style>
