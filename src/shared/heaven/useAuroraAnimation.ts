/**
 * useAuroraAnimation — the aurora performance / quality layer.
 *
 * Decides how much the device can afford (ribbon count, blur, sparkles) and
 * exposes the reduced-motion preference. Everything the aurora animates is
 * GPU-only (transform + opacity); this just dials the *amount* of work.
 */
import { ref, onMounted, onUnmounted } from 'vue'

export type QualityTier = 'high' | 'medium' | 'low'

export interface QualityBudget {
  /** hard cap on simultaneous ribbons */
  maxRibbons: number
  /** max blur radius (px) — blur is the single most expensive thing */
  maxBlur: number
  /** allow the legendary sparkle layer */
  sparkles: boolean
  /** allow mix-blend-mode: screen (slightly pricier compositing) */
  blend: boolean
}

const BUDGETS: Record<QualityTier, QualityBudget> = {
  high: { maxRibbons: 9, maxBlur: 26, sparkles: true, blend: true },
  medium: { maxRibbons: 6, maxBlur: 18, sparkles: true, blend: true },
  low: { maxRibbons: 3, maxBlur: 10, sparkles: false, blend: false },
}

/** Cheap, synchronous capability probe — never blocks. */
export function detectQuality(): QualityTier {
  try {
    const cores = navigator.hardwareConcurrency || 8
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8
    const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
    if (cores <= 4 || mem <= 4) return 'low'
    if (mobile && cores <= 6) return 'medium'
    return 'high'
  } catch {
    return 'high'
  }
}

export function budgetFor(tier: QualityTier): QualityBudget {
  return BUDGETS[tier]
}

export function useAuroraAnimation() {
  const quality = ref<QualityTier>('high')
  const reduceMotion = ref(false)

  let mq: MediaQueryList | null = null
  const onMq = (e: MediaQueryListEvent | MediaQueryList) => { reduceMotion.value = e.matches }

  onMounted(() => {
    quality.value = detectQuality()
    try {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      reduceMotion.value = mq.matches
      mq.addEventListener?.('change', onMq)
    } catch { /* no-op */ }
  })
  onUnmounted(() => { mq?.removeEventListener?.('change', onMq) })

  return { quality, reduceMotion }
}
