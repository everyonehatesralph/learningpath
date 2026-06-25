<template>
  <div class="heaven" role="img" :aria-label="`Cartoon heaven sky — ${phaseLabel}`">
    <!-- back → front: sky · stars · moon · far clouds · sun · mid clouds · motes · near clouds -->
    <HeavenSky :sky="sky" />
    <StarField :sky="sky" />
    <AuroraSystem :aurora="aurora.state" :blend="auroraBlend" :paused="sky.paused || sky.reduceMotion" />
    <MoonSystem :sky="sky" />
    <SmokeLayer v-if="smoke" :sky="sky" :top="2" :speed="200" :scale="0.9" :opacity="0.55" :count="4" :seed="2" :blur="9" />
    <CloudLayer v-else :sky="sky" :top="6" :speed="170" :scale="0.85" :opacity="0.5" :count="4" :seed="2" :blur="2.5" />
    <SunSystem :sky="sky" />
    <SmokeLayer v-if="smoke" :sky="sky" :top="20" :speed="135" :scale="1.15" :opacity="0.65" :count="5" :seed="5" :blur="10" />
    <CloudLayer v-else :sky="sky" :top="22" :speed="115" :scale="1.05" :opacity="0.85" :count="5" :seed="5" />
    <ParticleLayer :sky="sky" />
    <SmokeLayer v-if="smoke" :sky="sky" :top="46" :speed="90" :scale="1.7" :opacity="0.72" :count="4" :seed="8" :blur="12" />
    <CloudLayer v-else :sky="sky" :top="52" :speed="74" :scale="1.55" :opacity="0.96" :count="4" :seed="8" />
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import HeavenSky from './HeavenSky.vue'
import SunSystem from './SunSystem.vue'
import MoonSystem from './MoonSystem.vue'
import CloudLayer from './CloudLayer.vue'
import SmokeLayer from './SmokeLayer.vue'
import StarField from './StarField.vue'
import ParticleLayer from './ParticleLayer.vue'
import AuroraSystem from './AuroraSystem.vue'
import { useSkyTime } from './useSkyTime'
import { useSkyColors } from './useSkyColors'
import { useSkyAnimation } from './useSkyAnimation'
import { useAurora } from './useAurora'
import { useAuroraAnimation } from './useAuroraAnimation'
import { usePerformance } from '../composables/usePerformance.js'

/**
 * HeavenBackground — the premium animated Cartoon Heaven for the Grade 7-9
 * dashboard. Procedural sky (no image assets), real-time day/night driven by
 * the selected country's local time, smooth interpolated phase transitions.
 *
 *   <HeavenBackground country="Japan" />          // explicit country
 *   <HeavenBackground :timezone="'America/Los_Angeles'" />  // explicit US zone
 *   <HeavenBackground />                            // auto-detect local zone
 */
const props = defineProps<{
  country?: string | null
  timezone?: string | null
  previewHour?: number | null   // force a phase (preview/QA); null = real time
  smoke?: boolean               // swap the cloud bands for drifting smoke
}>()

const { fractionalHour, phase, sunPosition, moonPosition, setCountry, setPreviewHour } = useSkyTime({
  country: props.country ?? null,
  timezone: props.timezone ?? null,
  previewHour: props.previewHour ?? null,
})
const { colors, gradient } = useSkyColors(fractionalHour)
const { reduceMotion, paused } = useSkyAnimation()
const { reduced: perfReduced } = usePerformance()  // Lite mode / low-end → calm the sky

// rare aurora night-event system (quality-scaled for low-end devices)
const { quality } = useAuroraAnimation()
const aurora = useAurora(phase, { quality })
const auroraBlend = computed(() => quality.value !== 'low')

// react to prop changes (e.g. user picks a different country)
watch(() => [props.country, props.timezone], ([c, tz]) => setCountry(c ?? null, tz ?? null))
watch(() => props.previewHour, (h) => setPreviewHour(h ?? null))

// single reactive bundle handed to every layer
const sky = computed(() => ({
  hour: fractionalHour.value,
  phase: phase.value,
  colors: colors.value,
  gradient: gradient.value,
  sun: { x: sunPosition.value.x, y: sunPosition.value.y, opacity: colors.value.sunOpacity },
  moon: { x: moonPosition.value.x, y: moonPosition.value.y, opacity: colors.value.moonOpacity },
  nightAmount: colors.value.nightAmount,
  starOpacity: colors.value.starOpacity,
  hazeOpacity: colors.value.hazeOpacity,
  reduceMotion: reduceMotion.value || perfReduced.value,
  paused: paused.value,
  aurora: aurora.state,   // live aurora event → clouds read its tint
}))

const PHASE_LABELS: Record<string, string> = {
  night: 'night', sunrise: 'sunrise', morning: 'morning', noon: 'noon',
  afternoon: 'afternoon', sunset: 'sunset', goldenHour: 'golden hour', twilight: 'twilight',
}
const phaseLabel = computed(() => PHASE_LABELS[phase.value] ?? phase.value)

// allow the parent to drive it programmatically too
defineExpose({ setCountry, setPreviewHour, phase, sky, triggerAurora: aurora.triggerNow })
</script>

<style scoped>
.heaven {
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: size;          /* cqw units → responsive sun/moon/cloud sizing */
  isolation: isolate;
  background: #0b0e13;            /* fallback before first paint */
  user-select: none;
}
</style>
