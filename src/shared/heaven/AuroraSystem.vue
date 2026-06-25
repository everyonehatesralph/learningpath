<template>
  <Transition name="aurora-mount">
    <div
      v-if="aurora.active"
      class="aurora"
      :class="{ 'is-legendary': aurora.variant === 'legendary' }"
      :style="{ opacity: aurora.envelope, transition: `opacity ${aurora.fadeDur}s ease` }"
      aria-hidden="true"
    >
      <!-- ambient sky glow — tints the whole night with the dominant tone -->
      <div
        class="aurora__glow"
        :style="{ background: `radial-gradient(130% 78% at 50% -6%, ${aurora.glowColor}55 0%, ${aurora.glowColor}22 34%, transparent 64%)` }"
      ></div>

      <!-- the curtain field (additively blended for a soft glow) -->
      <div class="aurora__ribbons">
        <AuroraRibbon
          v-for="rb in aurora.ribbons"
          :key="rb.id"
          :ribbon="rb"
          :blend="blend"
          :paused="paused"
        />
      </div>

      <!-- legendary: floating golden sparkles -->
      <div v-if="aurora.sparkles" class="aurora__sparkles" :class="{ 'is-paused': paused }">
        <span
          v-for="s in sparkles"
          :key="s.i"
          class="spark"
          :style="{
            left: s.x + '%', top: s.y + '%', width: s.size + 'px', height: s.size + 'px',
            '--sdur': s.dur + 's', '--sdelay': s.delay + 's',
          }"
        ></span>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import AuroraRibbon from './AuroraRibbon.vue'
import type { AuroraState } from './useAurora'

// Renders the active aurora event. Position in the layer stack (set by the
// parent) is: above stars, below moon glow + clouds + particles.
const props = defineProps<{ aurora: AuroraState; blend?: boolean; paused?: boolean }>()

interface Spark { i: number; x: number; y: number; size: number; delay: number; dur: number }
const sparkles = ref<Spark[]>([])

// generate sparkle positions ONCE per event (never per reactive tick → no flicker)
watch(
  () => [props.aurora.active, props.aurora.sparkleCount] as const,
  ([active, count]) => {
    if (active && count) {
      sparkles.value = Array.from({ length: count }, (_, i) => ({
        i, x: Math.random() * 100, y: Math.random() * 56,
        size: 2 + Math.random() * 4, delay: Math.random() * 6, dur: 3 + Math.random() * 4,
      }))
    } else if (!active) {
      sparkles.value = []
    }
  },
  { immediate: true },
)
</script>

<style scoped>
.aurora {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 66%;
  pointer-events: none;
  overflow: visible;
  contain: layout paint;
}
.aurora__glow {
  position: absolute;
  inset: -10% -10% -30% -10%;
  filter: blur(6px);
}
.aurora__ribbons {
  position: absolute;
  inset: 0;
}
.is-legendary .aurora__glow { filter: blur(10px) saturate(1.15); }

/* legendary sparkles */
.aurora__sparkles { position: absolute; inset: 0; }
.spark {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, #fff7df 0%, #ffe08a 45%, rgba(255, 224, 138, 0) 72%);
  box-shadow: 0 0 6px rgba(255, 230, 160, 0.8);
  opacity: 0;
  will-change: transform, opacity;
  animation: sparkTwinkle var(--sdur) ease-in-out infinite;
  animation-delay: var(--sdelay);
}
@keyframes sparkTwinkle {
  0%, 100% { opacity: 0; transform: translateY(0) scale(0.6); }
  45%, 55% { opacity: 1; transform: translateY(-6px) scale(1.1); }
}
.aurora__sparkles.is-paused .spark { animation-play-state: paused; }

/* mount/unmount safety fade (the envelope handles the slow event fade) */
.aurora-mount-enter-active, .aurora-mount-leave-active { transition: opacity 0.6s ease; }
.aurora-mount-enter-from, .aurora-mount-leave-to { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .spark { animation: none; opacity: 0.8; }
}
</style>
