<template>
  <div
    class="moon"
    :class="{ 'is-still': sky.reduceMotion }"
    :style="{ left: sky.moon.x + '%', top: sky.moon.y + '%', opacity: sky.moon.opacity }"
    aria-hidden="true"
  >
    <div class="moon__halo"></div>
    <div class="moon__disc">
      <span class="moon__crater moon__crater--a"></span>
      <span class="moon__crater moon__crater--b"></span>
      <span class="moon__crater moon__crater--c"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
// Night-only cartoon moon. Opacity is driven by `sky.moon.opacity` (rises at
// twilight, full at night); a soft halo + slow float give it a dreamy feel.
defineProps<{ sky: any }>()
</script>

<style scoped>
.moon {
  position: absolute;
  width: 9cqw;
  height: 9cqw;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  pointer-events: none;
  transition: top 6s linear, left 6s linear, opacity 2.4s ease;
  animation: moonFloat 9s ease-in-out infinite;
  will-change: transform, opacity;
}
.moon__halo {
  position: absolute;
  width: 230%;
  height: 230%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(214, 224, 255, 0.55) 0%, rgba(214, 224, 255, 0) 68%);
  filter: blur(2px);
  animation: moonHalo 6s ease-in-out infinite;
}
.moon__disc {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(circle at 36% 32%, #ffffff 0%, #eef1ff 42%, #c9d2f2 100%);
  box-shadow: 0 0 4cqw rgba(210, 222, 255, 0.7), inset -0.6cqw -0.6cqw 1.4cqw rgba(150, 162, 210, 0.55);
}
.moon__crater {
  position: absolute;
  border-radius: 50%;
  background: rgba(168, 180, 220, 0.5);
  box-shadow: inset 0.1cqw 0.1cqw 0.2cqw rgba(120, 134, 180, 0.5);
}
.moon__crater--a { width: 22%; height: 22%; top: 26%; left: 30%; }
.moon__crater--b { width: 14%; height: 14%; top: 54%; left: 56%; }
.moon__crater--c { width: 10%; height: 10%; top: 38%; left: 64%; }

@keyframes moonFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.4cqw); } }
@keyframes moonHalo { 0%, 100% { opacity: 0.8; transform: scale(1); } 50% { opacity: 1; transform: scale(1.06); } }

.moon.is-still { animation: none; }
.moon.is-still .moon__halo { animation: none; }

@media (prefers-reduced-motion: reduce) {
  .moon, .moon__halo { animation: none; }
}
</style>
