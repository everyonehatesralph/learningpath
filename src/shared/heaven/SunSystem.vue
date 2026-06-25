<template>
  <div
    class="sun"
    :class="{ 'is-still': sky.reduceMotion }"
    :style="{
      left: sky.sun.x + '%',
      top: sky.sun.y + '%',
      opacity: sky.sun.opacity,
    }"
    aria-hidden="true"
  >
    <!-- soft atmospheric rays -->
    <div
      class="sun__rays"
      :style="{ background: `conic-gradient(from 0deg, ${sky.colors.sunGlow}00, ${sky.colors.sunGlow}55, ${sky.colors.sunGlow}00 12deg)` }"
    ></div>
    <!-- wide ambient glow -->
    <div
      class="sun__glow"
      :style="{ background: `radial-gradient(circle, ${sky.colors.sunGlow} 0%, ${sky.colors.sunGlow}00 70%)` }"
    ></div>
    <!-- the disc -->
    <div
      class="sun__disc"
      :style="{
        background: `radial-gradient(circle at 38% 34%, #ffffff 0%, ${sky.colors.sun} 46%, ${sky.colors.sun} 100%)`,
        boxShadow: `0 0 5cqw ${sky.colors.sunGlow}, 0 0 12cqw ${sky.colors.sunGlow}aa`,
      }"
    ></div>
  </div>
</template>

<script setup lang="ts">
// Animated sun: position + colour temperature come from useSkyTime/useSkyColors;
// the rays rotate slowly and the disc breathes for a living, magical feel.
defineProps<{ sky: any }>()
</script>

<style scoped>
.sun {
  position: absolute;
  width: 11cqw;
  height: 11cqw;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  pointer-events: none;
  /* position eases as the sun arcs; opacity fades across phases */
  transition: top 6s linear, left 6s linear, opacity 2.4s ease;
  will-change: transform, opacity;
}
.sun__disc,
.sun__glow,
.sun__rays {
  position: absolute;
  border-radius: 50%;
  transition: background 1.5s ease, box-shadow 1.5s ease;
}
.sun__disc {
  width: 100%;
  height: 100%;
  animation: sunBreathe 6s ease-in-out infinite;
}
.sun__glow {
  width: 260%;
  height: 260%;
  filter: blur(2px);
  animation: sunGlow 6s ease-in-out infinite;
}
.sun__rays {
  width: 320%;
  height: 320%;
  filter: blur(3px);
  opacity: 0.8;
  animation: sunSpin 60s linear infinite;
}
@keyframes sunSpin { to { transform: rotate(360deg); } }
@keyframes sunBreathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
@keyframes sunGlow { 0%, 100% { opacity: 0.85; transform: scale(1); } 50% { opacity: 1; transform: scale(1.08); } }

.sun.is-still .sun__rays,
.sun.is-still .sun__disc,
.sun.is-still .sun__glow { animation: none; }
.sun.is-still { transition: opacity 0.6s ease; }

@media (prefers-reduced-motion: reduce) {
  .sun__rays, .sun__disc, .sun__glow { animation: none; }
  .sun { transition: opacity 0.6s ease; }
}
</style>
