<template>
  <div class="particles" :class="{ 'is-still': sky.reduceMotion || sky.paused }" aria-hidden="true">
    <span
      v-for="(p, i) in particles"
      :key="i"
      class="particle"
      :style="{
        left: p.x + '%',
        width: p.size + 'px',
        height: p.size + 'px',
        opacity: p.opacity * intensity,
        animationDelay: p.delay + 's',
        animationDuration: p.duration + 's',
        '--drift': p.drift + 'px',
        background: `radial-gradient(circle, ${sky.colors.ambient} 0%, ${sky.colors.ambient}00 70%)`,
      }"
    ></span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { generateParticles } from './useSkyAnimation'

// Floating ambient light motes for that "magical and alive" feel. They drift
// upward and sway; brightest during golden hour / night, subtle at midday.
const props = defineProps<{ sky: any }>()
const particles = generateParticles(22)

// more visible in low light + warm hours, gentle by day
const intensity = computed(() => 0.45 + props.sky.nightAmount * 0.55)
</script>

<style scoped>
.particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.particle {
  position: absolute;
  bottom: -6%;
  border-radius: 50%;
  filter: blur(0.5px);
  animation-name: floatUp;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  will-change: transform, opacity;
}
@keyframes floatUp {
  0% { transform: translate(0, 0) scale(0.6); opacity: 0; }
  12% { opacity: 1; }
  88% { opacity: 1; }
  100% { transform: translate(var(--drift), -112vh) scale(1.1); opacity: 0; }
}
.particles.is-still .particle { animation: none; opacity: 0 !important; }
@media (prefers-reduced-motion: reduce) {
  .particle { animation: none; opacity: 0 !important; }
}
</style>
