/**
 * usePerformance — one app-wide quality signal so heavy visuals can scale down
 * on low-end student devices (cheap phones / integrated GPUs / low RAM).
 *
 *  • `tier`   — auto-detected 'low' | 'medium' | 'high'
 *  • `lite`   — explicit user "Lite mode" toggle (persisted)
 *  • `reduced`— true when we should calm effects (lite OR low tier)
 *  • `galaxyDpr` / `galaxyDensityScale` — knobs for the WebGL galaxy
 *
 * Module-level singleton: every component shares the same reactive state and
 * the same persisted preference.
 */
import { ref, computed } from 'vue'

function detectTier() {
  try {
    const cores = navigator.hardwareConcurrency || 8
    const mem = navigator.deviceMemory || 8
    const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
    if (cores <= 4 || mem <= 4) return 'low'
    if (mobile && cores <= 6) return 'medium'
    return 'high'
  } catch {
    return 'high'
  }
}

const LITE_KEY = 'peech.perf.lite'
function loadLite() {
  try { return localStorage.getItem(LITE_KEY) === '1' } catch { return false }
}

// shared singleton state
const tier = ref(detectTier())
const lite = ref(loadLite())

function setLite(v) {
  lite.value = !!v
  try { localStorage.setItem(LITE_KEY, lite.value ? '1' : '0') } catch { /* no-op */ }
}
function toggleLite() { setLite(!lite.value) }

// calm effects on low-end OR when the student opts into Lite mode
const reduced = computed(() => lite.value || tier.value === 'low')

// devicePixelRatio for the full-screen galaxy shader. Rendering BELOW 1× on
// weak GPUs cuts per-pixel fragment work dramatically (CSS upscales the canvas).
const galaxyDpr = computed(() => {
  if (reduced.value) return 0.6
  return tier.value === 'medium' ? 0.85 : 1
})
const galaxyDensityScale = computed(() => (reduced.value ? 0.5 : tier.value === 'medium' ? 0.8 : 1))

export function usePerformance() {
  return { tier, lite, reduced, galaxyDpr, galaxyDensityScale, setLite, toggleLite }
}
