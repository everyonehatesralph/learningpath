<template>
  <!--
    The Route Map — the railway's establishing shot & overview. A premium
    metro-diagram of the whole line: four coloured chapter segments, twenty
    stops, terminal diamonds, START/finish markers, and your train sitting
    where you are. Tap a chapter to ride there; tap anywhere to board.
  -->
  <div class="rmap" role="img" aria-label="Manila Railway Adventure — route map" @click="$emit('enter')">
    <div class="rmap-inner">
      <i class="rmap-accent" aria-hidden="true"></i>

      <header class="rmap-head">
        <svg class="rmap-roundel" viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="18" fill="none" stroke="#FFD86B" stroke-width="5" />
          <rect x="2" y="17" width="40" height="10" rx="3" fill="#FFD86B" />
          <text x="22" y="25" text-anchor="middle" class="roundel-txt">MANILA</text>
        </svg>
        <div class="rmap-title">
          <h2>The Manila Railway Adventure</h2>
          <p>{{ completedCount }}/20 stations · {{ percent }}% of the line conquered</p>
          <div class="rmap-bar" aria-hidden="true"><i :style="{ width: percent + '%' }"></i></div>
        </div>
      </header>

      <svg class="rmap-svg" viewBox="0 0 980 430" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="rmGrid" width="34" height="34" patternUnits="userSpaceOnUse">
            <circle cx="1.3" cy="1.3" r="1.3" fill="rgba(255,255,255,0.055)" />
          </pattern>
        </defs>
        <!-- transit-paper texture -->
        <rect x="0" y="0" width="980" height="430" rx="18" fill="url(#rmGrid)" />

        <!-- the line: one flowing S through four zones -->
        <path :d="LINE" class="rl-base" />
        <path v-for="(seg, ci) in SEGMENTS" :key="'seg' + ci" :d="seg" pathLength="100" class="rl-seg"
              :style="{ stroke: COLORS[ci], opacity: completedCount >= ci * 5 ? 1 : 0.35, '--ci': ci }" />
        <path :d="LINE" class="rl-done" pathLength="100" :style="{ strokeDashoffset: 100 - (Math.min(completedCount, 20) / 20) * 100 }" />

        <!-- START pill at the first stop -->
        <g :transform="`translate(${DOTS[0][0]} ${DOTS[0][1]})`" aria-hidden="true">
          <rect x="-31" y="18" width="62" height="22" rx="11" class="rl-startbg" />
          <text y="33" text-anchor="middle" class="rl-start-txt">START</text>
        </g>

        <!-- finish flag at the last stop -->
        <g :transform="`translate(${DOTS[19][0]} ${DOTS[19][1]})`" aria-hidden="true">
          <line x1="0" y1="-12" x2="0" y2="-40" stroke="#E8EDF2" stroke-width="3" stroke-linecap="round" />
          <g class="rl-finish">
            <rect x="1" y="-40" width="7" height="7" fill="#E8EDF2" /><rect x="8" y="-40" width="7" height="7" fill="#2B2B30" />
            <rect x="15" y="-40" width="7" height="7" fill="#E8EDF2" />
            <rect x="1" y="-33" width="7" height="7" fill="#2B2B30" /><rect x="8" y="-33" width="7" height="7" fill="#E8EDF2" />
            <rect x="15" y="-33" width="7" height="7" fill="#2B2B30" />
          </g>
        </g>

        <!-- chapter labels -->
        <g v-for="(lb, ci) in LABELS" :key="'lb' + ci" :transform="`translate(${lb.x} ${lb.y})`"
           class="rl-chip" :class="{ locked: completedCount < ci * 5 }" role="button" tabindex="0"
           :aria-label="`${progress[ci]?.name} — ${progress[ci]?.done ?? 0} of 5. Ride there.`"
           @click.stop="$emit('jump', ci)" @keydown.enter.stop.prevent="$emit('jump', ci)">
          <rect x="-86" y="-19" width="172" height="40" rx="20" class="rl-chip-bg" :style="{ stroke: COLORS[ci] }" />
          <circle cx="-72" cy="1" r="5" :fill="COLORS[ci]" />
          <text x="6" y="-3" text-anchor="middle" class="rl-chip-name">{{ progress[ci]?.name }}</text>
          <text x="6" y="13" text-anchor="middle" class="rl-chip-sub"
                :style="progress[ci]?.complete ? { fill: COLORS[ci] } : null">{{ progress[ci]?.complete ? '✓ complete' : completedCount < ci * 5 ? '🔒 locked' : `${progress[ci]?.done ?? 0}/5 stations` }}</text>
        </g>

        <!-- stations -->
        <g v-for="(p, i) in DOTS" :key="'d' + i" :transform="`translate(${p[0]} ${p[1]})`">
          <!-- "you are next" beacon -->
          <circle v-if="i === completedCount && completedCount < 20" class="rl-next" r="9"
                  :style="{ stroke: COLORS[Math.floor(i / 5)] }" />
          <template v-if="(i + 1) % 5 === 0">
            <rect x="-8" y="-8" width="16" height="16" rx="4" :transform="'rotate(45)'" class="rl-dot rl-term"
                  :class="{ done: i < completedCount }" :style="{ stroke: COLORS[Math.floor(i / 5)] }" />
          </template>
          <circle v-else r="7" class="rl-dot" :class="{ done: i < completedCount }" :style="{ stroke: COLORS[Math.floor(i / 5)] }" />
        </g>

        <!-- your train marker (outer g positions · inner g bobs) -->
        <g :transform="`translate(${trainPos[0]} ${trainPos[1]})`">
          <g class="rl-train">
            <ellipse cx="0" cy="-2" rx="17" ry="4" fill="rgba(0,0,0,0.4)" />
            <rect x="-15" y="-24" width="30" height="17" rx="5" fill="#B5483A" stroke="#7E2F26" stroke-width="2" />
            <rect x="-9" y="-20" width="7" height="6" rx="2" fill="#FFE9A3" />
            <rect x="2" y="-20" width="7" height="6" rx="2" fill="#FFE9A3" />
            <circle cx="-7" cy="-6" r="3.4" fill="#2B2B30" />
            <circle cx="7" cy="-6" r="3.4" fill="#2B2B30" />
          </g>
        </g>
      </svg>

      <footer class="rmap-foot">
        <div class="rmap-legend" aria-hidden="true">
          <span><i class="lg-dot"></i>Station</span>
          <span><i class="lg-term"></i>Terminal</span>
          <span><i class="lg-done"></i>Conquered</span>
        </div>
        <p class="rmap-hint">Tap a chapter — or anywhere — to board the train 🚂</p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  progress: { type: Array, default: () => [] },
  completedCount: { type: Number, default: 0 },
  percent: { type: Number, default: 0 },
  calm: { type: Boolean, default: false },
})
defineEmits(['enter', 'jump'])

// chapter line colours: heritage gold · metro sky · nature green · future teal
const COLORS = ['#E8A33D', '#5BA3E8', '#6FBF5A', '#37D9C8']

// one S-curve, 20 evenly spread points (hand-laid for the diagram look)
const DOTS = [
  [70, 96], [150, 80], [230, 72], [310, 80], [390, 100],
  [470, 130], [550, 158], [630, 172], [710, 170], [790, 152],
  [848, 212], [800, 268], [720, 296], [640, 304], [560, 296],
  [480, 308], [400, 332], [320, 350], [240, 358], [150, 352],
]
const seg = (a, b) => {
  let d = `M ${DOTS[a][0]} ${DOTS[a][1]}`
  for (let i = a + 1; i <= b; i++) {
    const p = DOTS[i - 1]
    const q = DOTS[i]
    const dx = (q[0] - p[0]) * 0.5
    d += ` C ${p[0] + dx} ${p[1]}, ${q[0] - dx} ${q[1]}, ${q[0]} ${q[1]}`
  }
  return d
}
const LINE = seg(0, 19)
const SEGMENTS = [seg(0, 4), seg(4, 9), seg(9, 14), seg(14, 19)]
const LABELS = [
  { x: 230, y: 30 },
  { x: 640, y: 120 },
  { x: 720, y: 250 },
  { x: 320, y: 402 },
]

const trainPos = computed(() => DOTS[Math.max(0, Math.min(props.completedCount, 19))])
</script>

<style scoped>
.rmap { position: absolute; inset: 0; cursor: pointer; display: grid; place-items: center; }
.rmap-inner {
  position: relative;
  width: min(1040px, 94%);
  background: linear-gradient(165deg, rgba(18, 28, 44, 0.88), rgba(9, 14, 24, 0.93));
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 26px;
  backdrop-filter: blur(14px);
  padding: 24px 28px 14px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  overflow: hidden;
}
/* four-colour transit accent across the top */
.rmap-accent {
  position: absolute; top: 0; left: 0; right: 0; height: 5px;
  background: linear-gradient(90deg, #E8A33D 0 25%, #5BA3E8 0 50%, #6FBF5A 0 75%, #37D9C8 0 100%);
}

.rmap-head { display: flex; align-items: center; gap: 16px; color: #f2f6fb; }
.rmap-roundel { width: 46px; height: 46px; flex-shrink: 0; filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.4)); }
.roundel-txt { font-size: 7.5px; font-weight: 900; fill: #1c2430; letter-spacing: 0.6px; }
.rmap-title { flex: 1; min-width: 0; }
.rmap-head h2 { margin: 0; font-size: 21px; letter-spacing: 0.3px; }
.rmap-head p { margin: 2px 0 0; font-size: 13px; color: #ffd86b; font-weight: 700; }
.rmap-bar { margin-top: 7px; height: 5px; border-radius: 999px; background: rgba(255, 255, 255, 0.12); max-width: 420px; }
.rmap-bar i { display: block; height: 100%; border-radius: inherit;
  background: linear-gradient(90deg, #FFD86B, #FFB347); transition: width 0.8s cubic-bezier(0.34, 1.06, 0.5, 1); }

.rmap-svg { width: 100%; display: block; }

.rl-base { fill: none; stroke: rgba(255, 255, 255, 0.13); stroke-width: 13; stroke-linecap: round; }
.rl-seg { fill: none; stroke-width: 9; stroke-linecap: round; transition: opacity 0.4s ease; stroke-dasharray: 100; }
.rmap:not(.calm) .rl-seg { animation: rlDraw 0.7s ease-out both; animation-delay: calc(var(--ci, 0) * 0.22s + 0.1s); }
@keyframes rlDraw { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
.rl-done { fill: none; stroke: #ffffff; stroke-opacity: 0.85; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 100; transition: stroke-dashoffset 0.8s ease; }

.rl-dot { fill: #101826; stroke-width: 4; }
.rl-dot.done { fill: #FFD86B; }
.rl-term { stroke-width: 4.5; }
.rl-next { fill: none; stroke-width: 3; opacity: 0.8; transform-box: fill-box; transform-origin: center; }
.rmap:not(.calm) .rl-next { animation: rlNext 1.8s ease-out infinite; }
@keyframes rlNext { 0% { transform: scale(0.7); opacity: 0.9; } 100% { transform: scale(1.9); opacity: 0; } }

.rl-startbg { fill: rgba(255, 216, 107, 0.16); stroke: #FFD86B; stroke-width: 1.6; }
.rl-start-txt { font-size: 11px; font-weight: 900; fill: #FFD86B; letter-spacing: 1.6px; }
.rl-finish { transform-box: fill-box; transform-origin: 0% 100%; }
.rmap:not(.calm) .rl-finish { animation: rlWaveFlag 3s ease-in-out infinite; }
@keyframes rlWaveFlag { 0%, 100% { transform: skewY(0); } 50% { transform: skewY(-4deg); } }

.rl-chip { cursor: pointer; pointer-events: auto; }
.rl-chip-bg { fill: rgba(14, 21, 33, 0.94); stroke-width: 2.5; transition: stroke-width 0.15s ease, fill 0.15s ease; }
.rl-chip:hover .rl-chip-bg, .rl-chip:focus-visible .rl-chip-bg { stroke-width: 4; fill: rgba(26, 38, 56, 0.96); }
.rl-chip.locked { opacity: 0.55; }
.rl-chip:focus-visible .rl-chip-bg { stroke: #fff; }
.rl-chip-name { font-size: 14px; font-weight: 800; fill: #fff; }
.rl-chip-sub { font-size: 11px; font-weight: 700; fill: #b9c6d6; }

.rl-train { filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5)); }
.rmap:not(.calm) .rl-train { animation: rlBob 2.2s ease-in-out infinite; }
@keyframes rlBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }

.rmap-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 6px 2px 4px; }
.rmap-legend { display: flex; gap: 16px; font-size: 11.5px; font-weight: 700; color: #8fa0b4; }
.rmap-legend span { display: inline-flex; align-items: center; gap: 6px; }
.rmap-legend i { display: inline-block; }
.lg-dot { width: 10px; height: 10px; border-radius: 50%; border: 3px solid #8fa0b4; background: #101826; }
.lg-term { width: 9px; height: 9px; border: 3px solid #8fa0b4; background: #101826; transform: rotate(45deg); border-radius: 2px; }
.lg-done { width: 10px; height: 10px; border-radius: 50%; border: 3px solid #FFD86B; background: #FFD86B; }
.rmap-hint { margin: 0; text-align: right; font-size: 13px; font-weight: 700; color: #f2f7fb; }

@media (max-width: 720px) {
  .rmap-inner { padding: 16px 14px 8px; }
  .rmap-head h2 { font-size: 16px; }
  .rmap-legend { display: none; }
  .rmap-hint { text-align: center; width: 100%; }
}
</style>
