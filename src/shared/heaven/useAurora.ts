/**
 * useAurora — the aurora *event* engine: random scheduler + state manager.
 *
 * Rolls the dice only during eligible night phases (twilight → pre-dawn), keeps
 * the aurora rare and exciting, runs the fade-in → hold → fade-out lifecycle,
 * pauses while the tab is hidden, and gracefully bows out if the sky brightens.
 */
import { reactive, computed, watch, onMounted, onUnmounted, type Ref } from 'vue'
import { generateAurora, type AuroraData, type AuroraVariant, type AuroraLevel, type AuroraRibbon } from './useAuroraGenerator'
import type { QualityTier } from './useAuroraAnimation'
import type { DayPhase } from './useSkyTime'

/** Aurora may only appear in these phases (twilight, late-evening, midnight, pre-dawn). */
const ELIGIBLE: DayPhase[] = ['twilight', 'night']
const CHECK_INTERVAL = 10 * 60_000  // roll every 10 minutes …
const APPEAR_CHANCE = 0.15          // … with a 15% chance — uncommon on purpose
const COOLDOWN = 9 * 60_000         // enforced quiet gap after an event

export interface AuroraState {
  active: boolean
  envelope: number          // 0..1 fade level (CSS-transitioned)
  fadeDur: number           // seconds for the current fade
  variant: AuroraVariant
  level: AuroraLevel
  intensity: number
  colors: string[]
  ribbons: AuroraRibbon[]
  glowColor: string
  gold: boolean
  sparkles: boolean
  sparkleCount: number
  cloudTint: { color: string; strength: number }
}

export function useAurora(phase: Ref<DayPhase>, opts: { quality: Ref<QualityTier> }) {
  const state = reactive<AuroraState>({
    active: false, envelope: 0, fadeDur: 30,
    variant: 'common', level: 'low', intensity: 0, colors: [], ribbons: [],
    glowColor: '#3ef0a8', gold: false, sparkles: false, sparkleCount: 0,
    cloudTint: { color: '#3ef0a8', strength: 0 },
  })

  const eligible = computed(() => ELIGIBLE.includes(phase.value))

  let checkTimer: ReturnType<typeof setInterval> | null = null
  let lifeTimers: ReturnType<typeof setTimeout>[] = []
  let cooldownUntil = 0

  const clearLife = () => { lifeTimers.forEach(clearTimeout); lifeTimers = [] }

  function applyData(d: AuroraData) {
    state.variant = d.variant
    state.level = d.level
    state.intensity = d.intensity
    state.colors = d.colors
    state.ribbons = d.ribbons
    state.glowColor = d.glowColor
    state.gold = d.gold
    state.sparkles = d.sparkles
    state.sparkleCount = d.sparkleCount
    state.cloudTint = d.cloudTint
  }

  function startEvent(forced?: AuroraVariant, holdMs?: number, fadeInMs?: number) {
    clearLife()
    const data = generateAurora(opts.quality.value, forced)
    if (holdMs != null) data.durationMs = holdMs
    if (fadeInMs != null) data.fadeInMs = fadeInMs
    applyData(data)
    state.active = true
    state.fadeDur = data.fadeInMs / 1000
    state.envelope = 0
    // two RAFs so the element is mounted at opacity 0 before we ramp it up
    requestAnimationFrame(() => requestAnimationFrame(() => { if (state.active) state.envelope = 1 }))
    lifeTimers.push(setTimeout(() => endEvent(data.fadeOutMs), data.fadeInMs + data.durationMs))
  }

  function endEvent(fadeOutMs = 24_000) {
    if (!state.active) return
    clearLife()
    state.fadeDur = fadeOutMs / 1000
    state.envelope = 0
    lifeTimers.push(setTimeout(() => {
      state.active = false
      cooldownUntil = Date.now() + COOLDOWN
    }, fadeOutMs))
  }

  function roll() {
    if (state.active || !eligible.value || document.hidden) return
    if (Date.now() < cooldownUntil) return
    if (Math.random() < APPEAR_CHANCE) startEvent()
  }

  /** Force an aurora immediately (dev preview / future "trigger" reward). */
  function triggerNow(variant?: AuroraVariant, holdMs?: number) {
    if (!state.active) startEvent(variant, holdMs)
  }

  // fade out gracefully if the sky leaves an eligible phase mid-event
  watch(eligible, (ok) => { if (!ok && state.active) endEvent(8000) })

  onMounted(() => {
    // DEV preview: localStorage 'peech.aurora.force' = 'common' | 'rare' | 'legendary' | '1'
    try {
      if (import.meta.env.DEV) {
        const forced = localStorage.getItem('peech.aurora.force')
        if (forced) {
          const v = (['common', 'rare', 'legendary'].includes(forced) ? forced : undefined) as AuroraVariant | undefined
          startEvent(v, 60 * 60_000, 1200) // hold ~1h, quick 1.2s reveal so it can be inspected
        }
      }
    } catch { /* no-op */ }
    checkTimer = setInterval(roll, CHECK_INTERVAL)
  })
  onUnmounted(() => {
    if (checkTimer) clearInterval(checkTimer)
    clearLife()
  })

  return { state, triggerNow, endEvent }
}
