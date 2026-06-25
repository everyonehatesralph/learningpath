<template>
  <div class="ribbon" :class="{ 'is-paused': paused }" :style="rootStyle">
    <div class="ribbon__sway" :style="swayStyle">
      <div class="ribbon__curtain" :style="curtainStyle"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { AuroraRibbon } from './useAuroraGenerator'

// A single aurora "curtain". Three nested layers each animate ONE transform
// (drift → sway → breathe) on independent, incommensurate durations, so the
// combined motion is organic and never visibly loops. All GPU (transform/opacity).
const props = defineProps<{ ribbon: AuroraRibbon; blend?: boolean; paused?: boolean }>()
const r = computed(() => props.ribbon)

const rootStyle = computed(() => ({
  left: r.value.x + '%',
  top: r.value.top + '%',
  width: r.value.width + 'cqw',
  height: r.value.height + '%',
  opacity: r.value.baseOpacity,
  '--drift': r.value.drift + 'px',
  '--drift-dur': r.value.driftDur + 's',
  '--delay': r.value.delay + 's',
} as Record<string, string | number>))

const swayStyle = computed(() => ({
  '--skew': r.value.skew + 'deg',
  '--sway-dur': r.value.swayDur + 's',
  '--delay': r.value.delay + 's',
} as Record<string, string | number>))

const curtainStyle = computed(() => ({
  background: `linear-gradient(to bottom, ${r.value.colorA} 4%, ${r.value.colorB} 48%, transparent 92%)`,
  filter: `blur(${r.value.blur}px)`,
  mixBlendMode: props.blend ? 'screen' : 'lighten',
  '--sy0': r.value.scaleLo,
  '--sy1': r.value.scaleHi,
  '--op0': r.value.opLo,
  '--op1': r.value.opHi,
  '--breathe-dur': r.value.breatheDur + 's',
  '--shimmer-dur': r.value.shimmerDur + 's',
  '--delay': r.value.delay + 's',
} as Record<string, string | number>))
</script>

<style scoped>
.ribbon {
  position: absolute;
  pointer-events: none;
  will-change: transform;
  animation: auroraDrift var(--drift-dur) ease-in-out infinite;
  animation-delay: var(--delay);
}
.ribbon__sway {
  position: absolute;
  inset: 0;
  will-change: transform;
  animation: auroraSway var(--sway-dur) ease-in-out infinite;
  animation-delay: var(--delay);
}
.ribbon__curtain {
  position: absolute;
  inset: 0;
  transform-origin: 50% 0%;
  border-radius: 44% 44% 50% 50% / 8% 8% 34% 34%;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 22%, #000 78%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 22%, #000 78%, transparent);
  will-change: transform, opacity;
  animation:
    auroraBreathe var(--breathe-dur) ease-in-out infinite,
    auroraShimmer var(--shimmer-dur) ease-in-out infinite;
  animation-delay: var(--delay);
}

@keyframes auroraDrift {
  0%, 100% { transform: translateX(calc(var(--drift) * -1)); }
  50% { transform: translateX(var(--drift)); }
}
@keyframes auroraSway {
  0%, 100% { transform: skewX(calc(var(--skew) * -1)); }
  50% { transform: skewX(var(--skew)); }
}
@keyframes auroraBreathe {
  0%, 100% { transform: scaleY(var(--sy0)); }
  50% { transform: scaleY(var(--sy1)); }
}
@keyframes auroraShimmer {
  0%, 100% { opacity: var(--op0); }
  50% { opacity: var(--op1); }
}

.ribbon.is-paused,
.ribbon.is-paused .ribbon__sway,
.ribbon.is-paused .ribbon__curtain { animation-play-state: paused; }

@media (prefers-reduced-motion: reduce) {
  .ribbon, .ribbon__sway, .ribbon__curtain { animation: none; }
  .ribbon__curtain { opacity: var(--op1); transform: scaleY(1.05); }
}
</style>
