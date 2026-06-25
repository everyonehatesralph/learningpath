<template>
  <!--
    One railway station (SVG fragment; parent translates to the track point).
    Themed per chapter (historic · metro · nature · future); the 5th station
    of each chapter is a grand TERMINAL that earns gold trim when completed.
    States: locked (faded, still) · active (glow + pulse, the train waits
    here) · completed (lit windows, check medallion, little flag).
  -->
  <g
    class="rs"
    :class="[`rs--${theme}`, `is-${state}`, { calm, terminal, moment }]"
    role="button"
    tabindex="0"
    :aria-label="ariaLabel"
    :aria-disabled="state === 'locked' ? 'true' : null"
    @click="$emit('activate', station.id)"
    @keydown.enter.prevent="$emit('activate', station.id)"
    @keydown.space.prevent="$emit('activate', station.id)"
  >
    <defs v-if="state === 'active'">
      <radialGradient :id="'spotlightGrad-' + station.id" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff" stop-opacity="0.8" />
        <stop offset="100%" stop-color="#fff" stop-opacity="0" />
      </radialGradient>
    </defs>
    <circle v-if="state === 'active'" class="rs-spotlight" cx="0" :cy="terminal ? -20 : -10" :r="terminal ? 80 : 60" :fill="`url(#spotlightGrad-${station.id})`" />
    <ellipse class="rs-shadow" cx="0" cy="6" :rx="terminal ? 52 : 36" :ry="terminal ? 11 : 8" />
    <ellipse v-if="state === 'active'" class="rs-glow" cx="0" cy="2" :rx="terminal ? 60 : 42" :ry="terminal ? 14 : 10" />
    <circle v-if="state === 'active'" class="rs-pulse" cx="0" :cy="terminal ? -34 : -26" :r="terminal ? 52 : 38" />

    <g class="rs-art" :transform="terminal ? 'scale(1.22)' : 'scale(1)'">
      <!-- platform -->
      <rect x="-44" y="-4" width="88" height="9" rx="3" fill="var(--rw-stone)" />
      <rect x="-44" y="-4" width="88" height="3.5" rx="1.7" fill="#ffffff" opacity="0.25" />

      <!-- building body, themed -->
      <template v-if="theme === 'historic'">
        <!-- bahay na bato: stone base + cream wooden upper floor -->
        <rect x="-32" y="-22" width="64" height="18" rx="2" fill="#C8B49A" stroke="#8A6E52" stroke-width="1.5" />
        <rect x="-32" y="-46" width="64" height="26" rx="2" fill="#F4E6CF" stroke="#A8825C" stroke-width="1.5" />
        <rect x="-34" y="-23" width="68" height="3.5" rx="1.7" fill="#8A5A36" />
        <!-- terracotta roof -->
        <path d="M-39,-46 L0,-69 L39,-46 Z" fill="#D2603F" stroke="#9E4129" stroke-width="2" stroke-linejoin="round" />
        <path d="M-33,-48 L0,-67 L33,-48" fill="none" stroke="#E8845E" stroke-width="2.2" opacity="0.8" />
        <!-- capiz lattice windows -->
        <rect x="-24" y="-42" width="14" height="16" rx="2" fill="#7A5230" />
        <rect class="rs-win" x="-22" y="-40" width="10" height="12" rx="1.5" />
        <path d="M-17,-40 v12 M-22,-34 h10" stroke="#7A5230" stroke-width="1.2" />
        <rect x="10" y="-42" width="14" height="16" rx="2" fill="#7A5230" />
        <rect class="rs-win" x="12" y="-40" width="10" height="12" rx="1.5" />
        <path d="M17,-40 v12 M12,-34 h10" stroke="#7A5230" stroke-width="1.2" />
        <!-- arched stone doorway -->
        <path d="M-8,-4 v-12 a8,8 0 0 1 16,0 v12 Z" fill="#8A6E52" />
        <path d="M-6,-4 v-11 a6,6 0 0 1 12,0 v11 Z" fill="#4A3018" />
        <!-- bell gable -->
        <rect x="-5" y="-76" width="10" height="8" fill="#F4E6CF" stroke="#A8825C" stroke-width="1.4" />
        <path d="M-8,-76 L0,-83 L8,-76 Z" fill="#D2603F" stroke="#9E4129" stroke-width="1.4" />
        <circle cx="0" cy="-72" r="2.6" fill="#D4AF37" class="rs-bell" />
        <!-- banderitas festoon the station the train waits at -->
        <g v-if="state === 'active'" class="rs-bandi">
          <path d="M-40,-58 Q0,-50 40,-58" fill="none" stroke="#8A6E52" stroke-width="1.2" />
          <path d="M-32,-56.6 l3.2,6 l3.2,-6.6 Z" fill="#E8543F" />
          <path d="M-20,-54.8 l3.2,6 l3.2,-6.4 Z" fill="#F9D03F" />
          <path d="M-8,-53.8 l3.2,6 l3.2,-6.2 Z" fill="#6BCBFF" />
          <path d="M4,-53.9 l3.2,6 l3.2,-6.1 Z" fill="#80ED99" />
          <path d="M16,-54.9 l3.2,6 l3.2,-6.3 Z" fill="#F4A8C0" />
          <path d="M28,-56.5 l3.2,6 l3.2,-6.6 Z" fill="#F9D03F" />
        </g>
      </template>
      <template v-else-if="theme === 'metro'">
        <!-- steel columns -->
        <rect x="-36" y="-32" width="5" height="28" rx="2" fill="#5B7A94" />
        <rect x="31" y="-32" width="5" height="28" rx="2" fill="#5B7A94" />
        <!-- interior back wall -->
        <rect x="-32" y="-28" width="64" height="24" fill="#2C3E52" />
        <!-- lit waiting hall -->
        <rect class="rs-win" x="-26" y="-24" width="52" height="14" rx="2" />
        <!-- commuters appear once the station is conquered -->
        <g v-if="state === 'completed'" fill="#16242F" opacity="0.9">
          <circle cx="-13" cy="-19" r="3" />
          <rect x="-16" y="-16.5" width="6" height="7" rx="2.5" />
          <circle cx="9" cy="-18.4" r="2.6" />
          <rect x="6.4" y="-16.2" width="5.2" height="6.6" rx="2.2" />
        </g>
        <!-- platform doors -->
        <rect x="-9" y="-15" width="18" height="11" rx="2" fill="#1C2D3D" />
        <path d="M0,-15 v11" stroke="#5B7A94" stroke-width="1.4" />
        <!-- blue glass canopy on a steel frame -->
        <path d="M-42,-28 Q0,-66 42,-28 L42,-24 L-42,-24 Z" fill="#8FC4E8" opacity="0.92" stroke="#3E6E90" stroke-width="2" />
        <path d="M-30,-31 Q0,-57 30,-31 M-16,-39 Q0,-51 16,-39" stroke="#3E6E90" stroke-width="1.6" fill="none" opacity="0.7" />
        <path d="M-36,-28 Q0,-61 36,-28" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.55" />
        <!-- station clock under the canopy -->
        <g transform="translate(0 -42)">
          <line x1="0" y1="-7" x2="0" y2="-3" stroke="#3E6E90" stroke-width="1.6" />
          <circle r="5.5" fill="#F2F6FA" stroke="#3E6E90" stroke-width="1.6" />
          <path d="M0,-3 V0 H2.6" stroke="#2C3E52" stroke-width="1.3" fill="none" stroke-linecap="round" />
        </g>
      </template>
      <template v-else-if="theme === 'nature'">
        <!-- nipa hut on bamboo stilts -->
        <g stroke="#A8804C" stroke-width="4" stroke-linecap="round">
          <line x1="-22" y1="-3" x2="-22" y2="-18" />
          <line x1="22" y1="-3" x2="22" y2="-18" />
          <line x1="-8" y1="-3" x2="-8" y2="-18" />
        </g>
        <!-- woven bamboo body -->
        <rect x="-28" y="-44" width="56" height="27" rx="3" fill="#C49A62" stroke="#8A5A36" stroke-width="2" />
        <path d="M-28,-37 h56 M-28,-30 h56 M-28,-23 h56" stroke="#8A5A36" stroke-width="1.2" opacity="0.5" />
        <path d="M-14,-44 v27 M14,-44 v27" stroke="#8A5A36" stroke-width="1.2" opacity="0.3" />
        <!-- thatched nipa roof -->
        <path d="M-40,-42 Q-20,-70 0,-70 Q20,-70 40,-42 L34,-38 Q0,-62 -34,-38 Z" fill="#9A7B3F" stroke="#6E5526" stroke-width="2" stroke-linejoin="round" />
        <path d="M-34,-40 Q0,-64 34,-40" stroke="#B8964F" stroke-width="3" fill="none" stroke-linecap="round" />
        <path d="M-24,-46 q4,3 8,0 m6,3 q4,3 8,0 m6,-3 q4,3 8,0" stroke="#6E5526" stroke-width="1.4" fill="none" opacity="0.5" />
        <!-- window + door with bamboo ladder -->
        <rect x="-20" y="-38" width="13" height="12" rx="1.5" fill="#4A3018" />
        <rect class="rs-win" x="-18.5" y="-36.5" width="10" height="9" />
        <rect x="3" y="-38" width="14" height="20" rx="2" fill="#4A3018" />
        <path d="M6,-18 L6,-4 M14,-18 L14,-4 M6,-13 h8 M6,-8 h8" stroke="#A8804C" stroke-width="2" stroke-linecap="round" />
        <!-- hanging lantern warms up once conquered -->
        <line x1="-30" y1="-44" x2="-30" y2="-37" stroke="#6E5526" stroke-width="1.6" />
        <circle cx="-30" cy="-34" r="3.4" :fill="state === 'completed' ? 'var(--rw-glow)' : '#8A8378'" />
      </template>
      <template v-else>
        <!-- landing-pad lights -->
        <g class="rs-padlights">
          <circle cx="-30" cy="-2" r="2" />
          <circle cx="-10" cy="-1" r="2" />
          <circle cx="10" cy="-1" r="2" />
          <circle cx="30" cy="-2" r="2" />
        </g>
        <!-- glass pod -->
        <path d="M-30,-4 L-30,-18 Q0,-56 30,-18 L30,-4 Z" fill="#3A5E80" stroke="#00F0FF" stroke-width="1.8" />
        <path d="M-26,-5 L-26,-18 Q0,-50 26,-18 L26,-5 Z" fill="#1E3A56" />
        <path d="M-20,-16 Q0,-42 20,-16" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.3" />
        <!-- glowing porthole -->
        <ellipse cx="0" cy="-22" rx="14" ry="9" fill="#00F0FF" opacity="0.18" />
        <circle class="rs-win" cx="0" cy="-22" r="5.5" />
        <!-- door -->
        <path d="M-9,-4 L-6,-17 L6,-17 L9,-4 Z" fill="#00F0FF" opacity="0.16" stroke="#00F0FF" stroke-width="1.2" />
        <line x1="0" y1="-4" x2="0" y2="-16" stroke="#00F0FF" stroke-width="1" opacity="0.6" />
        <!-- hologram ring hovering above -->
        <g transform="translate(0 -50)">
          <g class="rs-holo">
            <ellipse rx="20" ry="5.5" fill="none" stroke="#00F0FF" stroke-width="2" opacity="0.65" />
            <ellipse rx="12" ry="3.2" fill="none" stroke="#00F0FF" stroke-width="1.4" opacity="0.4" />
          </g>
        </g>
        <!-- antenna beacon · beam fires once conquered -->
        <line x1="0" y1="-42" x2="0" y2="-58" stroke="#00F0FF" stroke-width="1.5" />
        <circle class="rs-beacon" cx="0" cy="-61" r="3" fill="#00F0FF" />
        <path v-if="state === 'completed'" class="rs-beam" d="M-3,-60 L-8,-84 L8,-84 L3,-60 Z" fill="#00F0FF" />
      </template>

      <!-- gold trim once a terminal is conquered -->
      <template v-if="terminal && state === 'completed'">
        <path d="M-40,-4 h80" stroke="#F9D03F" stroke-width="3.5" stroke-linecap="round" />
        <circle cx="-36" cy="-9" r="3" fill="#F9D03F" />
        <circle cx="36" cy="-9" r="3" fill="#F9D03F" />
        <path d="M0,-66 l3,6.5 7,.7 -5.2,4.7 1.5,6.9 -6.3-3.6 -6.3,3.6 1.5-6.9 -5.2-4.7 7-.7 Z" fill="#F9D03F" stroke="#C9941C" stroke-width="1.4" class="rs-star" />
      </template>

      <!-- station sign -->
      <g transform="translate(36 -14)">
        <line x1="0" y1="10" x2="0" y2="-12" stroke="#5A6066" stroke-width="3" stroke-linecap="round" />
        <circle cx="0" cy="-19" r="11" class="rs-signbg" />
        <text y="-18.5" text-anchor="middle" dominant-baseline="central" class="rs-num">{{ String(num).padStart(2, '0') }}</text>
      </g>

      <!-- completed medallion -->
      <g v-if="state === 'completed'" class="rs-medal" transform="translate(-34 -48)">
        <circle r="10" fill="#F9D03F" stroke="#C9941C" stroke-width="2" />
        <path d="M-4.2,0 L-1,3.4 L4.6,-3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>

    <!-- hover / focus tooltip -->
    <g class="rs-tip" aria-hidden="true">
      <rect x="-92" y="-104" width="184" height="26" rx="13" />
      <text x="0" y="-86.5" text-anchor="middle">🚉 {{ station.name }} · +{{ station.xp }} XP</text>
    </g>

    <circle cx="0" cy="-22" :r="terminal ? 58 : 44" fill="transparent" stroke="none" />
  </g>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  station: { type: Object, required: true },        // { id, name, xp }
  state: { type: String, required: true },           // locked | active | completed
  theme: { type: String, default: 'historic' },      // historic | metro | nature | future
  terminal: { type: Boolean, default: false },
  index: { type: Number, default: 1 },
  total: { type: Number, default: 5 },
  num: { type: Number, default: 1 },
  calm: { type: Boolean, default: false },
})
defineEmits(['activate'])

const STATE_HINT = {
  locked: 'locked — arrive at the earlier stations first',
  active: 'the train is here — tap to depart',
  completed: 'completed',
}
const ariaLabel = computed(
  () =>
    `Station ${props.index} of ${props.total} — ${props.station.name}${props.terminal ? ', chapter terminal' : ''}, ${props.station.xp} XP, ${STATE_HINT[props.state]}`,
)

// one-shot celebration on live completion
const moment = ref(false)
let momentT = 0
watch(
  () => props.state,
  (now, was) => {
    if (was === 'active' && now === 'completed' && !props.calm) {
      moment.value = true
      window.clearTimeout(momentT)
      momentT = window.setTimeout(() => (moment.value = false), 2000)
    }
  },
)
</script>

<style scoped>
.rs { pointer-events: auto; cursor: pointer; }
.rs.is-locked { cursor: default; }
.rs-art { filter: brightness(calc(1 - var(--rw-night, 0) * 0.22)); transition: filter 0.3s ease, transform 0.3s ease; }
.rs.is-locked .rs-art { filter: grayscale(0.85) brightness(calc(0.8 - var(--rw-night, 0) * 0.22)); opacity: 0.95; }

.rs-shadow { fill: rgba(10, 16, 30, 0.3); }
.rs-glow { fill: var(--rw-glow); opacity: 0.32; }
.rs-spotlight { pointer-events: none; mix-blend-mode: overlay; opacity: 0.65; animation: rsSpot 3s ease-in-out infinite alternate; }
@keyframes rsSpot { 0% { opacity: 0.4; transform: scale(0.9); } 100% { opacity: 0.8; transform: scale(1.1); } }

.rs-pulse { fill: none; stroke: var(--rw-glow); stroke-width: 4; opacity: 0.8; transform-box: fill-box; transform-origin: center; }
.rs:not(.calm) .rs-pulse { animation: rsPulse 1.8s cubic-bezier(0.1, 0.8, 0.3, 1) infinite; }
@keyframes rsPulse { 0% { transform: scale(0.3); opacity: 0.9; stroke-width: 8; } 100% { transform: scale(1.4); opacity: 0; stroke-width: 2; } }

.rs.wiggle .rs-art { animation: rsWiggle 0.4s ease; }
@keyframes rsWiggle { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }

.rs.is-active:not(.calm) .rs-art { animation: rsBob 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes rsBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3.5px); } }
.rs.is-active:hover .rs-art { transform: translateY(-5px) scale(1.08); filter: brightness(calc(1.15 - var(--rw-night, 0) * 0.1)) drop-shadow(0 12px 16px rgba(0,0,0,0.45)); transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.2s ease; }

/* windows light up: dark glass by day → warm glow at night; completed
   stations stay lit regardless (the celebration that persists) */
.rs-win { fill: #4A5A6E; opacity: 0.55; transition: fill 0.8s ease, opacity 0.8s ease; }
.rs.is-completed .rs-win { fill: var(--rw-glow); opacity: 0.95; }
.rs--future .rs-win { fill: #2A4A66; }

.rs-signbg { fill: rgba(16, 24, 38, 0.85); stroke: rgba(255, 255, 255, 0.5); stroke-width: 2; }
.rs-num { font-size: 11.5px; font-weight: 800; fill: #fff; letter-spacing: 0.4px; }

.rs-medal { transform-box: fill-box; transform-origin: center; }
.rs:not(.calm) .rs-medal { animation: rsPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.rs.moment .rs-art { animation: rsPop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1); transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes rsPop { from { transform: scale(0.86); } to { transform: scale(1); } }

.rs-star { transform-box: fill-box; transform-origin: center; }
.rs:not(.calm) .rs-star { animation: rsStar 3s ease-in-out infinite; }
@keyframes rsStar { 0%, 100% { transform: rotate(-6deg) scale(1); } 50% { transform: rotate(6deg) scale(1.12); } }

.rs-bell { opacity: calc(0.5 + var(--rw-night, 0) * 0.5); }

/* banderitas sway gently over the active historic station */
.rs-bandi { transform-box: fill-box; transform-origin: 50% 0%; }
.rs:not(.calm) .rs-bandi { animation: rsSway 3.4s ease-in-out infinite; }
@keyframes rsSway { 0%, 100% { transform: skewX(-2deg); } 50% { transform: skewX(2deg); } }

/* hologram ring hovers + breathes above the future pod */
.rs-holo { transform-box: fill-box; transform-origin: center; }
.rs:not(.calm) .rs-holo { animation: rsHolo 3s ease-in-out infinite; }
@keyframes rsHolo { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-3px) scale(0.88, 1); } }

/* landing-pad lights blink in sequence */
.rs-padlights circle { fill: var(--rw-neon, #37D9C8); opacity: 0.4; }
.rs:not(.calm) .rs-padlights circle { animation: rsBeacon 1.8s ease-in-out infinite; }
.rs:not(.calm) .rs-padlights circle:nth-child(2) { animation-delay: 0.45s; }
.rs:not(.calm) .rs-padlights circle:nth-child(3) { animation-delay: 0.9s; }
.rs:not(.calm) .rs-padlights circle:nth-child(4) { animation-delay: 1.35s; }

/* completed future pods fire a soft beacon beam */
.rs-beam { opacity: 0.16; }
.rs:not(.calm) .rs-beam { animation: rsBeam 2.6s ease-in-out infinite; }
@keyframes rsBeam { 0%, 100% { opacity: 0.08; } 50% { opacity: 0.28; } }
.rs-beacon { fill: var(--rw-neon); }
.rs:not(.calm) .rs-beacon { animation: rsBeacon 1.8s ease-in-out infinite; }
@keyframes rsBeacon { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
.rs-neonline { stroke: var(--rw-neon); stroke-width: 2.5; stroke-linecap: round; opacity: calc(0.4 + var(--rw-night, 0) * 0.6); }

.rs-tip { opacity: 0; pointer-events: none; transition: opacity 0.16s ease; }
.rs:hover .rs-tip, .rs:focus-visible .rs-tip { opacity: 1; }
.rs-tip rect { fill: rgba(13, 20, 28, 0.85); stroke: rgba(255, 255, 255, 0.28); stroke-width: 1; }
.rs-tip text { fill: #f2f6fb; font-size: 12px; font-weight: 700; }
.rs:focus { outline: none; }
.rs:focus-visible .rs-shadow { stroke: #fff; stroke-width: 3; }
</style>
