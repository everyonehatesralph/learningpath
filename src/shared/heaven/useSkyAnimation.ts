/**
 * useSkyAnimation — small animation utilities shared by the heaven layers.
 *
 *  • `reduceMotion` — respects `prefers-reduced-motion` (accessibility).
 *  • `paused` — true when the tab is hidden, so we can stop CSS animations and
 *    save battery / keep 60 FPS when the user returns (performance).
 *  • procedural generators for the star field and particle layer (no assets).
 *
 * Heavy work is intentionally pushed to pure CSS (GPU transforms + opacity);
 * these helpers only produce static descriptors that CSS then animates.
 */
import { ref, onMounted, onUnmounted } from 'vue'

export interface Star {
  x: number          // %
  y: number          // %
  size: number       // px
  delay: number      // s
  duration: number   // s
  baseOpacity: number
  /** a few large "hero" stars get a cross-glow */
  glow: boolean
}

export interface Particle {
  x: number          // %
  size: number       // px
  delay: number      // s
  duration: number   // s
  drift: number      // px horizontal sway
  opacity: number
}

/** Deterministic-enough PRNG so layouts are stable within a session. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

/** Procedurally scatter stars across the upper sky with random twinkle timing. */
export function generateStars(count = 64, seed = 7): Star[] {
  const r = rng(seed)
  const stars: Star[] = []
  for (let i = 0; i < count; i++) {
    const big = r() > 0.92
    stars.push({
      x: r() * 100,
      y: r() * 66,                       // keep stars in the upper ~2/3
      size: big ? 2.6 + r() * 1.6 : 1 + r() * 1.6,
      delay: r() * 6,
      duration: 2.4 + r() * 3.6,
      baseOpacity: 0.5 + r() * 0.5,
      glow: big,
    })
  }
  return stars
}

/** Procedurally place floating ambient light particles. */
export function generateParticles(count = 22, seed = 19): Particle[] {
  const r = rng(seed)
  const out: Particle[] = []
  for (let i = 0; i < count; i++) {
    out.push({
      x: r() * 100,
      size: 3 + r() * 6,
      delay: r() * 14,
      duration: 12 + r() * 12,
      drift: (r() - 0.5) * 60,
      opacity: 0.25 + r() * 0.5,
    })
  }
  return out
}

export function useSkyAnimation() {
  const reduceMotion = ref(false)
  const paused = ref(false)

  let mq: MediaQueryList | null = null
  const onMq = (e: MediaQueryListEvent | MediaQueryList) => { reduceMotion.value = e.matches }
  const onVis = () => { paused.value = document.hidden }

  onMounted(() => {
    try {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      reduceMotion.value = mq.matches
      mq.addEventListener?.('change', onMq)
    } catch { /* no-op */ }
    document.addEventListener('visibilitychange', onVis)
    onVis()
  })
  onUnmounted(() => {
    mq?.removeEventListener?.('change', onMq)
    document.removeEventListener('visibilitychange', onVis)
  })

  return { reduceMotion, paused }
}
