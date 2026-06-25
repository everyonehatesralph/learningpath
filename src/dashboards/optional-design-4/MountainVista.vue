<template>
  <!--
    The establishing shot & expedition map — Mount Apo as a single painterly
    composition against the live sky.

    Design system: strict depth layering (hazy far ridges → the luminous
    mountain → dark foreground hills), smooth bézier silhouettes only, one
    light direction (sun from the west/left), a waterfall feeding a river
    that DESCENDS the slope, and mist separating the layers. Every colour is
    an --exp-* token, so the whole postcard re-lights day → night.
  -->
  <div class="vista" role="img" aria-label="Mount Apo — the whole expedition at a glance" @click="$emit('enter')">
    <svg class="vista-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax meet">
      <defs>
        <linearGradient id="exp-v-rock" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" style="stop-color: var(--exp-rockHi)" />
          <stop offset="1" style="stop-color: var(--exp-rockMid)" />
        </linearGradient>
        <linearGradient id="exp-v-forest" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" style="stop-color: var(--exp-forestHi)" />
          <stop offset="0.6" style="stop-color: var(--exp-forestMid)" />
          <stop offset="1" style="stop-color: var(--exp-forestLo)" />
        </linearGradient>
        <radialGradient id="exp-v-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.2" />
          <stop offset="1" stop-color="#ffffff" stop-opacity="0" />
        </radialGradient>
        <clipPath id="exp-v-clip"><path :d="SILHOUETTE" /></clipPath>
      </defs>

      <!-- ── LAYER 1 · far ranges, hazy and light ── -->
      <path d="M-40,900 L-40,652 C140,596 290,632 420,668 C560,706 700,690 820,664 C980,630 1180,610 1330,648 C1450,678 1560,672 1640,652 L1640,900 Z"
            fill="var(--exp-ridgeFar)" opacity="0.42" />
      <path d="M-40,900 L-40,724 C120,688 260,712 400,744 C540,776 660,760 800,738 C980,710 1160,716 1320,752 C1460,784 1560,778 1640,756 L1640,900 Z"
            fill="var(--exp-ridgeNear)" opacity="0.45" />

      <!-- soft halo pulls the eye to the summit -->
      <circle cx="820" cy="210" r="190" fill="url(#exp-v-halo)" />

      <!-- ── LAYER 2 · Mount Apo ── -->
      <g clip-path="url(#exp-v-clip)">
        <!-- volcanic crown -->
        <rect x="0" y="100" width="1600" height="800" fill="url(#exp-v-rock)" />
        <!-- sunlit west plane / shaded east plane (one light source) -->
        <path d="M810,150 C760,290 700,420 640,540 L520,720 L824,720 Z" fill="#ffffff" opacity="0.16" />
        <path d="M836,150 C890,300 950,430 1010,560 L1130,740 L830,740 Z" fill="#0d2118" opacity="0.12" />

        <!-- rainforest skirt: full lower body, gentle bowed tree line -->
        <path d="M-40,900 L-40,540 Q820,400 1640,540 L1640,900 Z" fill="url(#exp-v-forest)" />

        <!-- canopy scallops along the tree line -->
        <g fill="var(--exp-canopy)">
          <ellipse v-for="(c, i) in treeline" :key="'tl' + i" :cx="c[0]" :cy="c[1]" :rx="c[2]" :ry="c[2] * 0.72" />
        </g>
        <g fill="var(--exp-forestHi)" opacity="0.45">
          <ellipse v-for="(c, i) in treelineHi" :key="'th' + i" :cx="c[0]" :cy="c[1]" :rx="c[2]" :ry="c[2] * 0.6" />
        </g>

        <!-- forested ridges sweeping down the slope (painterly volume) -->
        <ellipse cx="540" cy="716" rx="210" ry="66" fill="var(--exp-forestLo)" opacity="0.4" transform="rotate(-24 540 716)" />
        <ellipse cx="1110" cy="716" rx="210" ry="66" fill="var(--exp-forestLo)" opacity="0.4" transform="rotate(24 1110 716)" />
        <ellipse cx="700" cy="592" rx="130" ry="44" fill="var(--exp-forestHi)" opacity="0.25" transform="rotate(-36 700 592)" />
        <ellipse cx="820" cy="814" rx="340" ry="74" fill="var(--exp-forestDeep)" opacity="0.35" />

        <!-- the waterfall feeds a river that descends the mountainside -->
        <path d="M764,478 C756,506 748,524 742,546" fill="none" stroke="var(--exp-waterFoam)" stroke-width="5.5" stroke-linecap="round" opacity="0.85" />
        <path d="M742,546 C716,614 660,686 600,744 C558,784 514,814 472,842" fill="none" stroke="var(--exp-water)" stroke-width="10" stroke-linecap="round" opacity="0.95" />
        <path d="M742,546 C716,614 660,686 600,744 C558,784 514,814 472,842" fill="none" stroke="var(--exp-waterFoam)" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 16" opacity="0.7" class="v-flow" />
        <path d="M928,560 C966,650 1030,730 1108,798" fill="none" stroke="var(--exp-water)" stroke-width="7" stroke-linecap="round" opacity="0.75" />

        <!-- mist where the mountain meets the valley -->
        <ellipse cx="800" cy="836" rx="940" ry="62" fill="#ffffff" opacity="0.14" />
        <ellipse cx="430" cy="804" rx="480" ry="42" fill="#ffffff" opacity="0.1" />
        <rect x="0" y="430" width="1600" height="54" fill="var(--exp-skyHaze)" opacity="0.25" />
      </g>
      <path :d="SILHOUETTE" fill="none" stroke="rgba(13,33,24,.3)" stroke-width="3" />

      <!-- crater + steam -->
      <ellipse cx="822" cy="156" rx="36" ry="9.5" fill="var(--exp-rockLo)" />
      <ellipse cx="822" cy="158.5" rx="23" ry="5.5" fill="#2B2017" opacity="0.65" />
      <g class="vent" transform="translate(806 152)"><circle class="steam s1" r="5" /></g>
      <g class="vent" transform="translate(838 155)"><circle class="steam s2" r="4" /></g>

      <!-- summit marker: PH flag once conquered, a goal flag until then -->
      <g transform="translate(822 140)">
        <line x1="0" y1="12" x2="0" y2="-36" stroke="#4A4036" stroke-width="5" stroke-linecap="round" />
        <g v-if="summitDone" class="v-flag">
          <rect x="2" y="-34" width="38" height="11" fill="#0038A8" />
          <rect x="2" y="-23" width="38" height="11" fill="#CE1126" />
          <path d="M2,-34 L18,-23 L2,-12 Z" fill="#FDFDFD" />
          <circle cx="8.4" cy="-23" r="2.6" fill="#FCD116" />
        </g>
        <path v-else class="v-flag" d="M2,-34 L36,-25 L2,-16 Z" fill="var(--exp-glow)" opacity="0.92" />
      </g>

      <!-- birds riding the thermals -->
      <path class="v-bird b1" d="M0,0 Q5,-5 10,0 Q15,-5 20,0" />
      <path class="v-bird b2" d="M0,0 Q4,-4 8,0 Q12,-4 16,0" />

      <!-- clouds drifting in front of the crown (depth cue) -->
      <g class="v-cloud c1" opacity="0.5">
        <ellipse cx="588" cy="318" rx="86" ry="20" fill="#fff" /><ellipse cx="648" cy="306" rx="56" ry="15" fill="#fff" /><ellipse cx="534" cy="308" rx="46" ry="13" fill="#fff" />
      </g>
      <g class="v-cloud c2" opacity="0.42">
        <ellipse cx="1064" cy="392" rx="98" ry="21" fill="#fff" /><ellipse cx="1132" cy="380" rx="58" ry="15" fill="#fff" /><ellipse cx="1000" cy="382" rx="48" ry="13" fill="#fff" />
      </g>

      <!-- the expedition trail up the face -->
      <path :d="TRAIL" class="v-trail-bed" />
      <path :d="TRAIL" class="v-trail-dash" />
      <path :d="TRAIL" class="v-trail-done" pathLength="100" :style="{ strokeDashoffset: doneOffset }" />

      <!-- chapter stops -->
      <g v-for="(s, ci) in STOPS" :key="'vs' + ci" :transform="`translate(${s[0]} ${s[1]})`"
         class="v-stop" :class="stopState(ci)" role="button" tabindex="0"
         :aria-label="`${progress[ci]?.name ?? 'Chapter ' + (ci + 1)} — ${progress[ci]?.done ?? 0} of 5 tasks. Fly there.`"
         @click.stop="$emit('jump', ci)" @keydown.enter.stop.prevent="$emit('jump', ci)">
        <circle v-if="stopState(ci) === 'is-current'" class="v-pulse" r="32" />
        <circle r="20.5" class="v-stop-bg" />
        <text y="1" text-anchor="middle" dominant-baseline="central" class="v-stop-ico">{{ stopIcon(ci) }}</text>
        <text y="44" text-anchor="middle" class="v-stop-count">{{ progress[ci]?.done ?? 0 }}/5</text>
      </g>

      <!-- ── LAYER 3 · dark foreground hills frame the valley ── -->
      <path d="M-40,900 L-40,788 C100,742 250,752 360,798 C440,830 520,852 600,866 L600,900 Z" fill="var(--exp-canopy)" />
      <path d="M1640,900 L1640,776 C1500,738 1370,750 1260,792 C1170,824 1090,850 1010,864 L1010,900 Z" fill="var(--exp-canopy)" />
      <path d="M-40,900 L-40,866 C320,830 640,852 900,866 C1180,880 1430,862 1640,844 L1640,900 Z" fill="var(--exp-forestDeep)" />
      <!-- stylised trees give the mountain its scale -->
      <g v-for="(t, i) in trees" :key="'tr' + i" :transform="`translate(${t[0]} ${t[1]}) scale(${t[2]})`" class="v-tree">
        <template v-if="t[3]">
          <rect x="-3" y="-6" width="6" height="14" rx="2" fill="#3A2A1C" />
          <path d="M0,-58 L17,-26 L-17,-26 Z" fill="var(--exp-forestLo)" />
          <path d="M0,-40 L21,-4 L-21,-4 Z" fill="var(--exp-canopy)" />
        </template>
        <template v-else>
          <rect x="-3" y="-4" width="6" height="14" rx="2" fill="#3A2A1C" />
          <circle cx="0" cy="-26" r="20" fill="var(--exp-canopy)" />
          <circle cx="-7" cy="-32" r="10" fill="var(--exp-forestLo)" />
        </template>
      </g>

      <!-- valley mist over the foreground -->
      <ellipse cx="800" cy="884" rx="900" ry="34" fill="#ffffff" opacity="0.08" />
    </svg>
    <p class="vista-hint">Tap a chapter — or anywhere — to hit the trail 🥾</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  progress: { type: Array, default: () => [] },     // chapterProgress rows
  completedCount: { type: Number, default: 0 },
  summitDone: { type: Boolean, default: false },
  calm: { type: Boolean, default: false },
})
defineEmits(['enter', 'jump'])

// One graceful concave volcano sweep — broad, grounded, pure smooth béziers.
const SILHOUETTE =
  'M-40,900 L-40,878 C60,872 120,866 180,852 C420,800 560,690 620,540 C680,402 744,282 792,182 C800,160 810,152 822,152 C834,152 844,160 852,182 C900,284 964,404 1024,546 C1086,694 1230,802 1460,852 C1520,864 1580,872 1640,878 L1640,900 Z'

// the trail climbs the face through all four chapters to the crater
const TRAIL =
  'M470,856 C530,834 545,812 556,792 C576,752 614,738 640,718 C672,694 682,668 690,640 C708,580 734,560 760,540 C788,520 796,500 798,480 C812,430 828,408 834,378 C844,334 840,302 838,274 C830,226 824,196 822,170'

// chapter stops sit ON the trail (trailhead → river → highlands → summit push)
const STOPS = [
  [556, 792],
  [690, 640],
  [798, 480],
  [838, 298],
]

// canopy scallops along the gently bowed tree line, inside the cone
const arcPoint = (t) => {
  const x = 660 + (985 - 660) * t
  const y = 492 - Math.sin(t * Math.PI) * 18 - (1 - t) * 14
  return [x, y]
}
const treeline = Array.from({ length: 11 }, (_, k) => {
  const [x, y] = arcPoint(k / 10)
  return [x, y + 8, 15 + ((k * 5) % 11)]
})
const treelineHi = Array.from({ length: 7 }, (_, k) => {
  const [x, y] = arcPoint(0.07 + k / 7)
  return [x - 6, y + 1, 10 + ((k * 3) % 6)]
})

// foreground trees: [x, y, scale, isPine]
const trees = [
  [120, 836, 1.5, true], [215, 858, 1.1, false], [310, 850, 1.7, true],
  [1320, 844, 1.65, true], [1430, 826, 1.15, false], [1525, 852, 1.4, true],
  [655, 886, 0.85, false], [975, 884, 0.8, true],
]

const doneOffset = computed(() => 100 - (Math.min(props.completedCount, 20) / 20) * 100)

const stopState = (ci) => {
  const row = props.progress[ci]
  if (!row) return 'is-locked'
  if (row.complete) return 'is-done'
  if (props.completedCount >= ci * 5) return 'is-current'
  return 'is-locked'
}
const stopIcon = (ci) => (stopState(ci) === 'is-done' ? '✓' : stopState(ci) === 'is-current' ? '🥾' : '🔒')
</script>

<style scoped>
.vista { position: absolute; inset: 0; cursor: pointer; }
.vista-svg { display: block; width: 100%; height: 100%; }

.v-trail-bed { fill: none; stroke: var(--exp-trailBed); stroke-width: 13; stroke-linecap: round; opacity: 0.9; }
.v-trail-dash { fill: none; stroke: var(--exp-trailDash); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1 12; }
.v-trail-done { fill: none; stroke: var(--exp-glow); stroke-width: 5.5; stroke-linecap: round; stroke-dasharray: 100; transition: stroke-dashoffset 0.8s ease; }

.v-stop { cursor: pointer; pointer-events: auto; }
.v-stop:focus-visible .v-stop-bg { stroke: #fff; stroke-width: 4; }
.v-stop-bg { fill: rgba(13, 20, 28, 0.84); stroke: rgba(255, 255, 255, 0.55); stroke-width: 2.5; }
.v-stop.is-done .v-stop-bg { fill: #2f7a44; stroke: #9fe8b5; }
.v-stop.is-locked { opacity: 0.74; }
.v-stop-ico { font-size: 18px; fill: #ffffff; font-weight: 800; }
.v-stop-count { font-size: 13.5px; font-weight: 800; fill: #ffffff; paint-order: stroke; stroke: rgba(10, 20, 8, 0.7); stroke-width: 3; }
.v-pulse { fill: none; stroke: #ffffff; stroke-width: 3.5; opacity: 0.6; transform-box: fill-box; transform-origin: center; }
.vista:not(.calm) .v-pulse { animation: vPulse 2s ease-out infinite; }
@keyframes vPulse { 0% { transform: scale(0.6); opacity: 0.65; } 100% { transform: scale(1.4); opacity: 0; } }

.v-cloud { transform-box: fill-box; }
.vista:not(.calm) .v-cloud { animation: vDrift ease-in-out infinite alternate; }
.v-cloud.c1 { animation-duration: 30s; }
.v-cloud.c2 { animation-duration: 38s; animation-delay: -12s; }
@keyframes vDrift { from { transform: translateX(-54px); } to { transform: translateX(54px); } }

.v-bird { fill: none; stroke: rgba(20, 32, 26, 0.7); stroke-width: 2.6; stroke-linecap: round; }
.v-bird.b1 { transform: translate(470px, 240px); }
.v-bird.b2 { transform: translate(1150px, 210px); }
.vista:not(.calm) .v-bird.b1 { animation: vSoar1 17s ease-in-out infinite alternate; }
.vista:not(.calm) .v-bird.b2 { animation: vSoar2 21s ease-in-out infinite alternate; }
@keyframes vSoar1 { from { transform: translate(470px, 240px); } to { transform: translate(630px, 198px); } }
@keyframes vSoar2 { from { transform: translate(1150px, 210px); } to { transform: translate(1000px, 252px); } }

.steam { fill: #e8edf2; opacity: 0; }
.vista:not(.calm) .steam.s1 { animation: vSteam 3.2s ease-out infinite; }
.vista:not(.calm) .steam.s2 { animation: vSteam 3.2s ease-out 1.6s infinite; }
@keyframes vSteam {
  0% { transform: translateY(0) scale(0.8); opacity: 0; }
  20% { opacity: 0.4; }
  100% { transform: translateY(-46px) scale(1.7); opacity: 0; }
}

.v-flag { transform-box: fill-box; transform-origin: 0% 60%; }
.vista:not(.calm) .v-flag { animation: vWave 3s ease-in-out infinite; }
@keyframes vWave { 0%, 100% { transform: skewY(0) scaleX(1); } 50% { transform: skewY(-3.5deg) scaleX(0.94); } }

.vista:not(.calm) .v-flow { animation: vFlow 2.6s linear infinite; }
@keyframes vFlow { to { stroke-dashoffset: -26; } }

.v-tree { filter: brightness(calc(1 - var(--exp-night, 0) * 0.25)); }

.vista-hint {
  position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%);
  margin: 0; font-size: 13px; font-weight: 700; color: #f2f7fb;
  background: rgba(13, 20, 28, 0.78); border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px; padding: 6px 16px; backdrop-filter: blur(8px);
  pointer-events: none; white-space: nowrap;
}
</style>
