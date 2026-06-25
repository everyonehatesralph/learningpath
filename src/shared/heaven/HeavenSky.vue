<template>
  <div class="sky" :style="{ background: sky.gradient }">
    <!-- night nebula: soft colour clouds that only show after dark -->
    <div class="sky__nebula" :style="{ opacity: sky.nightAmount * 0.55 }"></div>
    <!-- atmospheric horizon glow, tinted by the current phase -->
    <div
      class="sky__horizon"
      :style="{
        opacity: sky.hazeOpacity,
        background: `radial-gradient(120% 80% at 50% 118%, ${sky.colors.haze} 0%, transparent 62%)`,
      }"
    ></div>
    <!-- gentle top vignette for depth -->
    <div class="sky__vignette"></div>
  </div>
</template>

<script setup lang="ts">
// Pure-gradient procedural sky. The gradient itself is interpolated in JS
// (useSkyColors) so it melts between phases; this component only paints it and
// layers a night nebula + horizon glow on top for depth.
defineProps<{ sky: any }>()
</script>

<style scoped>
.sky {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.sky__nebula {
  position: absolute;
  inset: -10%;
  pointer-events: none;
  background:
    radial-gradient(38% 26% at 22% 30%, rgba(120, 90, 200, 0.5), transparent 70%),
    radial-gradient(44% 30% at 74% 22%, rgba(70, 120, 210, 0.42), transparent 72%),
    radial-gradient(50% 34% at 50% 60%, rgba(150, 80, 170, 0.32), transparent 75%);
  filter: blur(8px);
  transition: opacity 1.2s ease;
}
.sky__horizon {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 1.2s ease;
}
.sky__vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(130% 100% at 50% -20%, transparent 55%, rgba(0, 0, 0, 0.14) 100%);
}
</style>
