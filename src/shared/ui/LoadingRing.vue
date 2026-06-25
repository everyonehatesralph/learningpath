<template>
  <div class="lr" :class="{ 'lr--overlay': overlay }" role="status" :aria-label="label || 'Loading'">
    <div class="lr__ring" :style="{ width: size + 'px', height: size + 'px' }"></div>
    <span v-if="label" class="lr__label">{{ label }}</span>
  </div>
</template>

<script setup>
// Lightweight, GPU-only loading spinner. Use as an absolute overlay (default)
// while an async asset (e.g. a webp background) decodes, then fade the asset in.
defineProps({
  label: { type: String, default: '' },
  size: { type: Number, default: 46 },
  overlay: { type: Boolean, default: true },
})
</script>

<style scoped>
.lr {
  display: grid;
  place-items: center;
  gap: 12px;
  pointer-events: none;
}
.lr--overlay {
  position: absolute;
  inset: 0;
  z-index: 30;
}
.lr__ring {
  border-radius: 50%;
  border: 4px solid rgba(140, 150, 175, 0.22);
  border-top-color: #E9915C;
  border-right-color: #F2A86A;
  animation: lrSpin 0.8s linear infinite;
  will-change: transform;
  filter: drop-shadow(0 2px 8px rgba(233, 145, 92, 0.35));
}
.lr__label {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: #aeb4bf;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}
@keyframes lrSpin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lr__ring { animation-duration: 1.6s; } }
</style>
