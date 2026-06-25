<template>
  <!--
    One trail stop (SVG fragment — parent translates a <g> to the node point).
    Two variants, Tertiary-style rhythm:
      • anchor — the big themed landmark that opens each chapter
        (sign → waterfall → cave → camp), plus the Philippine-flag finale.
      • node   — the four small numbered checkpoints between anchors.
    Three states each + a one-shot completion "moment". Idle motion is CSS,
    gated by `calm` for Lite / reduced-motion.
  -->
  <g
    class="lm"
    :class="[`lm--${variant}`, `is-${state}`, { calm, moment }]"
    role="button"
    :tabindex="0"
    :aria-label="ariaLabel"
    :aria-disabled="state === 'locked' ? 'true' : null"
    @click="$emit('activate', task.id)"
    @keydown.enter.prevent="$emit('activate', task.id)"
    @keydown.space.prevent="$emit('activate', task.id)"
  >
    <!-- ground shadow + active glow -->
    <ellipse class="lm-shadow" cx="0" :cy="variant === 'anchor' ? 8 : 5" :rx="variant === 'anchor' ? 44 : 22" :ry="variant === 'anchor' ? 12 : 7" />
    <ellipse v-if="state === 'active'" class="lm-glow" cx="0" cy="4" :rx="variant === 'anchor' ? 52 : 28" :ry="variant === 'anchor' ? 15 : 9" />
    <circle v-if="state === 'active'" class="lm-pulse" cx="0" :cy="variant === 'anchor' ? -24 : -2" :r="variant === 'anchor' ? 46 : 26" />

    <!-- ══ SMALL CHECKPOINT NODE ══ -->
    <g v-if="variant === 'node'" class="lm-art">
      <circle r="17.5" class="nd-base" />
      <ellipse cx="-5" cy="-6.5" rx="7.5" ry="4.5" class="nd-gloss" />
      <template v-if="state === 'completed'">
        <circle r="17.5" fill="#F9D03F" fill-opacity="0.95" stroke="#C9941C" stroke-width="2.5" />
        <path d="M-6.5,0 L-1.6,5.2 L7.4,-4.4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </template>
      <template v-else-if="state === 'locked'">
        <rect x="-5.5" y="-3.4" width="11" height="9" rx="2.2" fill="none" stroke="#76808C" stroke-width="2.4" />
        <path d="M-3.4,-3.4 V-6.2 A3.4,3.4 0 0 1 3.4,-6.2 V-3.4" fill="none" stroke="#76808C" stroke-width="2.4" />
      </template>
      <text v-else y="1" text-anchor="middle" dominant-baseline="central" class="nd-num">{{ String(num).padStart(2, '0') }}</text>
    </g>

    <!-- ══ BIG CHAPTER ANCHOR ══ -->
    <g v-else class="lm-art">
      <!-- stone plaza grounds every anchor -->
      <ellipse cx="0" cy="4" rx="46" ry="13" fill="var(--exp-rockHi)" />
      <ellipse cx="0" cy="2" rx="46" ry="13" fill="none" stroke="var(--exp-rockLo)" stroke-width="2.5" />
      <ellipse cx="0" cy="3" rx="30" ry="8" fill="var(--exp-rockMid)" opacity="0.6" />

      <g transform="translate(0 -2) scale(1.45)">
        <!-- SIGN: wooden trailhead gate with bunting -->
        <template v-if="anchorKind === 'sign'">
          <rect x="-21" y="-46" width="5" height="48" rx="2" fill="#6E4F30" />
          <rect x="16" y="-46" width="5" height="48" rx="2" fill="#5D4226" />
          <rect x="-26" y="-44" width="52" height="17" rx="4" fill="#B0834E" stroke="#6E4F30" stroke-width="2.5" />
          <path d="M-16,-35.5 H10 M10,-35.5 l-5,-4 M10,-35.5 l-5,4" stroke="#5D4226" stroke-width="2.5" fill="none" stroke-linecap="round" />
          <rect x="-22" y="-24" width="44" height="11" rx="3" fill="#9C744A" stroke="#6E4F30" stroke-width="2" />
          <g class="lm-bunting">
            <path d="M-19,-52 Q0,-46 19,-52" fill="none" stroke="#5D4226" stroke-width="1.6" />
            <path d="M-14,-50.6 l3.4,6 l3.2,-5.4 Z" fill="#E8543F" />
            <path d="M-4,-49.4 l3.4,6 l3.2,-5.6 Z" fill="#F4C542" />
            <path d="M6,-50.4 l3.4,6 l3.2,-5.8 Z" fill="#4FA3D9" />
          </g>
        </template>

        <!-- WATERFALL: faceted cliff, mossy ledge, flowing ribbon, pool -->
        <template v-else-if="anchorKind === 'waterfall'">
          <path d="M-37,-22 L-25,-49 L21,-47 L37,-24 L29,-15 L-29,-15 Z" fill="var(--exp-rockMid)" />
          <path d="M-37,-22 L-25,-49 L-6,-48 L-20,-19 Z" fill="var(--exp-rockHi)" />
          <path d="M21,-47 L37,-24 L29,-15 L11,-17 Z" fill="var(--exp-rockLo)" opacity="0.85" />
          <ellipse cx="-21" cy="-46" rx="14" ry="6.5" fill="var(--exp-canopy)" />
          <ellipse cx="-11" cy="-48.5" rx="9" ry="4.6" fill="var(--exp-forestHi)" opacity="0.9" />
          <ellipse cx="23" cy="-44" rx="12" ry="5.5" fill="var(--exp-canopy)" />
          <path class="lm-fall" d="M-9,-19 Q-11,-7 -10,3 L10,3 Q11,-7 9,-19 Z" fill="var(--exp-water)" />
          <g class="lm-flow">
            <path d="M-5,-18 Q-6.5,-7 -5.5,2" class="strand" />
            <path d="M0.5,-18 Q0,-7 0.5,2" class="strand s2" />
            <path d="M6,-18 Q7,-7 6,2" class="strand s3" />
          </g>
          <ellipse cx="0" cy="6" rx="25" ry="7.5" fill="var(--exp-water)" />
          <ellipse class="lm-foam" cx="0" cy="4.4" rx="15" ry="4" fill="var(--exp-waterFoam)" opacity="0.85" />
          <g v-if="moment" class="lm-rainbow" aria-hidden="true">
            <path d="M-20,0 A20,18 0 0 1 20,0" stroke="#FF6B6B" />
            <path d="M-16.5,0 A16.5,15 0 0 1 16.5,0" stroke="#FFD93D" />
            <path d="M-13,0 A13,12 0 0 1 13,0" stroke="#6BCBFF" />
          </g>
        </template>

        <!-- CAVE: rock mound, dark mouth, crystals that glow at night -->
        <template v-else-if="anchorKind === 'cave'">
          <path d="M-34,3 Q-36,-30 0,-37 Q36,-30 34,3 Z" fill="var(--exp-rockHi)" />
          <path d="M-34,3 Q-36,-30 0,-37 Q14,-34 22,-24 Q-8,-28 -20,3 Z" fill="var(--exp-rockMid)" opacity="0.55" />
          <path d="M-21,3 Q-22,-20 0,-23 Q22,-20 21,3 Z" fill="var(--exp-rockLo)" />
          <path d="M-12,3 Q-12,-16 0,-16 Q12,-16 12,3 Z" fill="#1A1714" />
          <g class="lm-crystals">
            <path d="M-17,-1 l3,-9 l3.4,9 Z" fill="#9FE8FF" />
            <path d="M13,-2 l2.6,-7 l3,7 Z" fill="#C9B5FF" />
            <path d="M7,1 l2,-5.4 l2.4,5.4 Z" fill="#9FE8FF" />
          </g>
          <g v-if="moment" class="lm-bats" aria-hidden="true">
            <path class="bat b1" d="M0,-14 q-3,-4 -6,-1 q2,-4 6,-3 q4,-1 6,3 q-3,-3 -6,1 Z" fill="#262129" />
            <path class="bat b2" d="M0,-14 q-3,-4 -6,-1 q2,-4 6,-3 q4,-1 6,3 q-3,-3 -6,1 Z" fill="#262129" />
            <path class="bat b3" d="M0,-14 q-3,-4 -6,-1 q2,-4 6,-3 q4,-1 6,3 q-3,-3 -6,1 Z" fill="#262129" />
          </g>
        </template>

        <!-- CAMP: tent + campfire that stays lit once completed -->
        <template v-else-if="anchorKind === 'camp'">
          <path d="M-2,-42 L26,3 L-30,3 Z" fill="#D8694A" />
          <path d="M-2,-42 L26,3 L4,3 L0,-26 Z" fill="#B14E36" />
          <path d="M0,-27 L10,3 L-10,3 Z" fill="#3A2A24" />
          <line x1="-2" y1="-42" x2="-2" y2="-50" stroke="#6E4F30" stroke-width="2.6" stroke-linecap="round" />
          <path class="lm-camp-pennant" d="M-2,-50 L11,-45.6 L-2,-41.4 Z" fill="#F4C542" />
          <g transform="translate(-22 0)">
            <rect x="-7" y="-2.4" width="14" height="3.4" rx="1.7" fill="#6E4F30" transform="rotate(18)" />
            <rect x="-7" y="-2.4" width="14" height="3.4" rx="1.7" fill="#5D4226" transform="rotate(-18)" />
            <g v-if="lit" class="lm-fire">
              <path class="flame f1" d="M0,-3 Q-4.6,-9 -1.6,-15 Q0,-11.4 1.4,-14 Q5,-8.6 0,-3 Z" fill="#FF9D45" />
              <path class="flame f2" d="M0,-4 Q-2.4,-8 -0.6,-11.6 Q0.4,-9.4 1.2,-11 Q3,-7.6 0,-4 Z" fill="#FFD93D" />
              <circle class="smoke k1" cx="0" cy="-16" r="2.2" />
              <circle class="smoke k2" cx="2" cy="-16" r="1.7" />
            </g>
          </g>
        </template>

        <!-- FLAG finale: the Philippine flag hoists at the summit -->
        <template v-else-if="anchorKind === 'flag'">
          <line x1="0" y1="4" x2="0" y2="-62" stroke="#4A4036" stroke-width="4.5" stroke-linecap="round" />
          <circle cx="0" cy="-63" r="2.6" fill="#F4C542" />
          <g class="lm-flagpos" :class="{ hoisted: state === 'completed' }">
            <g v-if="philippine" class="lm-flag">
              <rect x="1" y="0" width="38" height="11.5" fill="#0038A8" />
              <rect x="1" y="11.5" width="38" height="11.5" fill="#CE1126" />
              <path d="M1,0 L17,11.5 L1,23 Z" fill="#FDFDFD" />
              <circle cx="7.4" cy="11.5" r="2.7" fill="#FCD116" />
            </g>
            <path v-else class="lm-flag" d="M1,0 L40,8 L1,16 Z" fill="#E8543F" />
          </g>
        </template>
      </g>

      <!-- completed medallion (anchors) -->
      <g v-if="state === 'completed'" class="lm-medal" transform="translate(30 -54)">
        <circle r="11.5" fill="#F9D03F" stroke="#C9941C" stroke-width="2" />
        <path d="M-4.8,0 L-1.1,3.9 L5.2,-3.3" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>

    <!-- hover / focus tooltip -->
    <g class="lm-tip" aria-hidden="true" :transform="`translate(0 ${variant === 'anchor' ? 0 : 26})`">
      <rect x="-86" y="-96" width="172" height="26" rx="13" />
      <text x="0" y="-78.5" text-anchor="middle">{{ emoji }} {{ task.name }} · +{{ task.xp }} XP</text>
    </g>

    <!-- generous invisible hit area -->
    <circle cx="0" :cy="variant === 'anchor' ? -22 : -2" :r="variant === 'anchor' ? 52 : 32" fill="transparent" stroke="none" />
  </g>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { TASK_EMOJI } from './expedition.js'

const props = defineProps({
  task: { type: Object, required: true },           // { id, type, name, xp }
  state: { type: String, required: true },           // locked | active | completed
  variant: { type: String, default: 'node' },        // anchor | node
  anchorKind: { type: String, default: 'sign' },     // sign | waterfall | cave | camp | flag
  index: { type: Number, default: 1 },               // 1-based within chapter
  total: { type: Number, default: 5 },
  num: { type: Number, default: 1 },                 // global 1-based (small-node label)
  philippine: { type: Boolean, default: false },     // summit finale → PH flag
  calm: { type: Boolean, default: false },
})
defineEmits(['activate'])

const emoji = computed(() => TASK_EMOJI[props.task.type] || '📍')

const STATE_HINT = {
  locked: 'locked — finish the earlier tasks first',
  active: 'tap to complete',
  completed: 'completed',
}
const ariaLabel = computed(
  () =>
    `Task ${props.index} of ${props.total} — ${props.task.name}, ${props.task.type}, ${props.task.xp} XP, ${STATE_HINT[props.state]}`,
)

// campfire stays lit forever once the camp anchor is completed
const lit = computed(() => props.anchorKind === 'camp' && props.state === 'completed')

// one-shot completion burst (bats / rainbow), only on a live transition
const moment = ref(false)
let momentT = 0
watch(
  () => props.state,
  (now, was) => {
    if (was === 'active' && now === 'completed' && !props.calm) {
      moment.value = true
      window.clearTimeout(momentT)
      momentT = window.setTimeout(() => (moment.value = false), 2100)
    }
  },
)
</script>

<style scoped>
.lm { pointer-events: auto; cursor: pointer; }
.lm.is-locked { cursor: default; }
/* art dims with the night (small fill-box surface); locked overrides with grey */
.lm-art { filter: brightness(calc(1 - var(--exp-night, 0) * 0.3)); }
.lm--anchor.is-locked .lm-art { filter: grayscale(0.85) opacity(0.62) brightness(calc(1 - var(--exp-night, 0) * 0.3)); }

.lm-shadow { fill: rgba(10, 24, 8, 0.3); }
.lm-glow { fill: var(--exp-glow); opacity: 0.3; }
.lm-pulse {
  fill: none; stroke: #fff; stroke-width: 3.5; opacity: 0.6;
  transform-box: fill-box; transform-origin: center;
}
.lm:not(.calm) .lm-pulse { animation: lmPulse 2s ease-out infinite; }
@keyframes lmPulse { 0% { transform: scale(0.55); opacity: 0.65; } 100% { transform: scale(1.25); opacity: 0; } }

/* locked-tap feedback (the scene toggles .wiggle) */
.lm.wiggle .lm-art { animation: lmWiggle 0.4s ease; }
@keyframes lmWiggle { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }

/* small checkpoint node */
.nd-base { fill: #FDFBF4; stroke: #D8CFBC; stroke-width: 2.5; }
.lm--node.is-locked .nd-base { fill: #EDF0F3; stroke: #9AA5B1; }
.lm--node.is-locked .lm-art { opacity: 0.85; }
.nd-gloss { fill: #ffffff; opacity: 0.85; }
.lm--node.is-locked .nd-gloss { opacity: 0.4; }
.nd-num { font-size: 14.5px; font-weight: 800; fill: #6F5B40; letter-spacing: 0.5px; }

.lm.is-active:not(.calm) .lm-art { animation: lmBob 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes lmBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
.lm.is-active:hover .lm-art { transform: translateY(-3px) scale(1.05); transition: transform 0.16s ease; }

/* medallion pop / node completion pop */
.lm-medal { transform-box: fill-box; transform-origin: center; }
.lm:not(.calm) .lm-medal { animation: lmPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.lm--node.moment .lm-art { animation: lmPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1); transform-box: fill-box; transform-origin: center; }
@keyframes lmPop { from { transform: scale(0); } to { transform: scale(1); } }

/* tooltip */
.lm-tip { opacity: 0; pointer-events: none; transition: opacity 0.16s ease; }
.lm:hover .lm-tip, .lm:focus-visible .lm-tip { opacity: 1; }
.lm-tip rect { fill: rgba(13, 20, 28, 0.85); stroke: rgba(255, 255, 255, 0.28); stroke-width: 1; }
.lm-tip text { fill: #f2f6fb; font-size: 12px; font-weight: 700; }
.lm:focus { outline: none; }
.lm:focus-visible .lm-shadow { stroke: #fff; stroke-width: 3; }

/* cave crystals glow with the night */
.lm-crystals { opacity: calc(0.45 + var(--exp-night, 0) * 0.55); }

/* waterfall flow */
.lm-flow .strand { fill: none; stroke: var(--exp-waterFoam); stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 7 9; opacity: 0.85; }
.lm:not(.calm) .lm-flow .strand { animation: lmFlow 1.1s linear infinite; }
.lm-flow .s2 { animation-delay: -0.4s !important; }
.lm-flow .s3 { animation-delay: -0.75s !important; }
@keyframes lmFlow { to { stroke-dashoffset: -16; } }
.lm:not(.calm) .lm-foam { animation: lmFoam 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes lmFoam { 0%, 100% { transform: scaleX(1); opacity: 0.85; } 50% { transform: scaleX(1.12); opacity: 0.65; } }

/* rainbow moment */
.lm-rainbow path { fill: none; stroke-width: 2.6; stroke-linecap: round; }
.lm-rainbow { animation: lmRainbow 2s ease both; }
@keyframes lmRainbow { 0% { opacity: 0; } 18% { opacity: 0.9; } 75% { opacity: 0.9; } 100% { opacity: 0; } }

/* bats moment */
.lm-bats .bat { transform-box: fill-box; transform-origin: center; }
.lm-bats .b1 { animation: lmBat1 1.5s ease-out both; }
.lm-bats .b2 { animation: lmBat2 1.7s ease-out 0.12s both; }
.lm-bats .b3 { animation: lmBat3 1.4s ease-out 0.24s both; }
@keyframes lmBat1 { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(-26px, -48px); opacity: 0; } }
@keyframes lmBat2 { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(6px, -56px); opacity: 0; } }
@keyframes lmBat3 { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(24px, -44px); opacity: 0; } }

/* campfire */
.lm-fire .flame { transform-box: fill-box; transform-origin: 50% 100%; }
.lm:not(.calm) .lm-fire .f1 { animation: lmFlame 0.55s ease-in-out infinite alternate; }
.lm:not(.calm) .lm-fire .f2 { animation: lmFlame 0.42s ease-in-out infinite alternate-reverse; }
@keyframes lmFlame { from { transform: scaleY(1) skewX(0); } to { transform: scaleY(1.18) skewX(-4deg); } }
.lm-fire .smoke { fill: #cfd6de; opacity: 0; }
.lm:not(.calm) .lm-fire .k1 { animation: lmSmoke 2.6s ease-out infinite; }
.lm:not(.calm) .lm-fire .k2 { animation: lmSmoke 2.6s ease-out 1.3s infinite; }
@keyframes lmSmoke {
  0% { transform: translateY(0); opacity: 0; }
  25% { opacity: 0.5; }
  100% { transform: translateY(-22px); opacity: 0; }
}

/* flags: resting mid-pole, hoisted to the top once completed */
.lm-flagpos { transform: translateY(-36px); transition: transform 0.9s cubic-bezier(0.33, 1, 0.5, 1); }
.lm-flagpos.hoisted { transform: translateY(-62px); }
.lm-flag { transform-box: fill-box; transform-origin: 0% 60%; }
.lm:not(.calm) .lm-flagpos.hoisted .lm-flag,
.lm.is-active:not(.calm) .lm-flag { animation: lmWave 3s ease-in-out infinite; }
@keyframes lmWave { 0%, 100% { transform: skewY(0) scaleX(1); } 50% { transform: skewY(-3.5deg) scaleX(0.94); } }

/* bunting + camp pennant sway */
.lm:not(.calm) .lm-bunting { animation: lmSway 3.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
.lm:not(.calm) .lm-camp-pennant { animation: lmWave 2.8s ease-in-out infinite; transform-box: fill-box; transform-origin: 0% 60%; }
@keyframes lmSway { from { transform: translateX(-1px); } to { transform: translateX(1px); } }
</style>
