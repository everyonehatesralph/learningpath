<template>
  <!--
    The Mount Apo world. Pure SVG, sized 1:1 to the generated world (1 unit =
    1 CSS px), painted with CSS variables so the whole mountain re-lights as
    the sky engine's nightAmount moves. No filters on large geometry (Chrome
    clamps big filter surfaces on tall maps); depth comes from gradients,
    silhouettes and haze strips. Idle animation pauses per-band when the band
    is scrolled offscreen (the dashboard toggles `sleeping`).
  -->
  <svg
    class="mscene"
    :class="{ calm }"
    :viewBox="`0 0 ${world.W} ${world.H}`"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="false"
  >
    <defs>
      <linearGradient id="exp-g-rainforest" x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" style="stop-color: var(--exp-forestHi)" />
        <stop offset="1" style="stop-color: var(--exp-forestDeep)" />
      </linearGradient>
      <linearGradient id="exp-g-river" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" style="stop-color: var(--exp-forestMid)" />
        <stop offset="1" style="stop-color: var(--exp-forestDeep)" />
      </linearGradient>
      <linearGradient id="exp-g-highlands" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" style="stop-color: var(--exp-rockHi)" />
        <stop offset="0.55" style="stop-color: var(--exp-forestLo)" />
        <stop offset="1" style="stop-color: var(--exp-forestDeep)" />
      </linearGradient>
      <linearGradient id="exp-g-summit" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0" style="stop-color: var(--exp-skyHaze)" />
        <stop offset="0.3" style="stop-color: var(--exp-rockHi)" />
        <stop offset="1" style="stop-color: var(--exp-rockMid)" />
      </linearGradient>
      <linearGradient id="exp-g-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color: var(--exp-skyHaze)" stop-opacity="0.55" />
        <stop offset="1" style="stop-color: var(--exp-skyHaze)" stop-opacity="0" />
      </linearGradient>
      <!-- the mountain silhouette clips all terrain — sky shows at the sides -->
      <clipPath id="exp-bodyclip"><path :d="bodyD" /></clipPath>
    </defs>

    <!-- parallax layers: distant ranges in the SKY behind the mountain; every
         set drifts gently relative to its own anchor as you scroll past it
         (the dashboard drives the per-set transforms) -->
    <g ref="farG" class="layer-far">
      <g v-for="(set, si) in deco.ridgeSets" :key="'frs' + si" class="ridge-set" :data-anchor="set.anchor">
        <path v-for="(r, i) in set.far" :key="i" :d="r.d" fill="var(--exp-ridgeFar)" :opacity="r.op" />
      </g>
    </g>
    <g ref="midG" class="layer-mid">
      <g v-for="(set, si) in deco.ridgeSets" :key="'mrs' + si" class="ridge-set" :data-anchor="set.anchor">
        <path v-for="(r, i) in set.mid" :key="i" :d="r.d" fill="var(--exp-ridgeNear)" :opacity="r.op" />
      </g>
    </g>

    <!-- ── THE MOUNTAIN: all terrain clipped to the tapering profile ── -->
    <g clip-path="url(#exp-bodyclip)">
    <!-- biome band backgrounds -->
    <g>
      <rect v-for="band in world.bands" :key="'bg' + band.chapterIdx"
            x="0" :y="band.yTop" :width="world.W" :height="band.yBottom - band.yTop" :fill="`url(#exp-g-${band.biome})`" />
    </g>

    <!-- biome bands -->
    <g v-for="band in world.bands" :key="'b' + band.chapterIdx" class="band" :class="{ 'band-asleep': sleeping.includes(band.chapterIdx) }">
      <!-- painterly ground texture -->
      <ellipse v-for="(t, i) in deco.texture[band.chapterIdx]" :key="'t' + i"
               :cx="t.x" :cy="t.y" :rx="t.rx" :ry="t.ry"
               :fill="t.light ? `var(--exp-${t.lightTok})` : `var(--exp-${t.darkTok})`"
               :opacity="t.op" :transform="`rotate(${t.rot} ${t.x} ${t.y})`" />

      <!-- jungle walls framing the forest chapters -->
      <template v-if="band.biome === 'rainforest' || band.biome === 'river'">
        <ellipse v-for="(c, i) in deco.jungle[band.chapterIdx]" :key="'j' + i"
                 :cx="c.x" :cy="c.y" :rx="c.rx" :ry="c.ry"
                 :fill="c.hi ? 'var(--exp-forestHi)' : 'var(--exp-canopy)'" :opacity="c.op" />
      </template>

      <!-- the river itself (bridges render above the trail, further down) -->
      <template v-if="band.biome === 'river'">
        <path v-for="(rv, i) in deco.rivers" :key="'rv' + i" :d="rv.d" class="river-water" />
        <path v-for="(rv, i) in deco.rivers" :key="'rf' + i" :d="rv.d" class="river-foam" />
      </template>

      <!-- scenery props -->
      <g v-for="(p, i) in propsByBand[band.chapterIdx]" :key="'p' + i"
         :transform="`translate(${p.x} ${p.y}) scale(${p.s * p.flip} ${p.s})`">
        <template v-if="p.kind === 'tree'">
          <ellipse cx="2" cy="2" rx="16" ry="5" fill="rgba(10,24,8,.18)" />
          <rect x="-3" y="-10" width="6" height="14" rx="2.5" fill="#6E4F30" />
          <ellipse cx="0" cy="-28" rx="22" ry="22" fill="var(--exp-canopy)" />
          <ellipse cx="9" cy="-22" rx="13" ry="12" fill="var(--exp-forestLo)" />
          <ellipse cx="-8" cy="-33" rx="12" ry="11" fill="var(--exp-forestHi)" opacity="0.9" />
        </template>
        <template v-else-if="p.kind === 'pine'">
          <ellipse cx="2" cy="2" rx="13" ry="4" fill="rgba(10,24,8,.18)" />
          <rect x="-2.5" y="-6" width="5" height="11" fill="#5D4226" />
          <path d="M0,-46 L14,-24 L-14,-24 Z" fill="var(--exp-forestLo)" />
          <path d="M0,-32 L17,-8 L-17,-8 Z" fill="var(--exp-forestDeep)" />
        </template>
        <template v-else-if="p.kind === 'fern'">
          <path d="M0,0 Q-8,-10 -11,-20 M0,0 Q-3,-13 -3,-25 M0,0 Q1,-15 4,-23 M0,0 Q7,-11 10,-18 M0,0 Q4,-8 12,-12"
                stroke="var(--exp-forestHi)" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.9" />
        </template>
        <template v-else-if="p.kind === 'reed'">
          <path d="M-4,0 L-5,-16 M0,0 L0,-20 M4,0 L5,-14" stroke="var(--exp-forestLo)" stroke-width="2.2" stroke-linecap="round" />
          <ellipse cx="0" cy="-21" rx="2.2" ry="4.4" fill="var(--exp-trailDash)" />
        </template>
        <template v-else-if="p.kind === 'flower'">
          <path d="M0,0 L0,-9 M-6,0 L-6.5,-6" stroke="var(--exp-forestLo)" stroke-width="1.8" stroke-linecap="round" />
          <circle cy="-11.6" r="3.4" fill="var(--exp-waterFoam)" />
          <circle cy="-11.6" r="1.5" fill="var(--exp-glow)" />
          <circle cx="-6.5" cy="-8" r="2.3" fill="var(--exp-waterFoam)" opacity="0.85" />
        </template>
        <template v-else-if="p.kind === 'boulder'">
          <ellipse cx="0" cy="-7" rx="15" ry="11" fill="var(--exp-rockMid)" />
          <ellipse cx="-4" cy="-11" rx="8" ry="5.5" fill="var(--exp-rockHi)" opacity="0.8" />
          <path d="M2,-13 L6,-5" stroke="var(--exp-rockLo)" stroke-width="1.6" stroke-linecap="round" />
        </template>
        <template v-else-if="p.kind === 'rock'">
          <path d="M-9,0 L-6,-9 L3,-11 L9,-3 L7,0 Z" fill="var(--exp-rockLo)" />
        </template>
        <template v-else-if="p.kind === 'vent'">
          <ellipse rx="6" ry="2.6" fill="var(--exp-rockLo)" />
          <circle class="steam s1" r="3.4" />
        </template>
        <template v-else>
          <path d="M0,0 Q-6,-7 -8,-14 M0,0 Q-2,-9 -2,-17 M0,0 Q1,-10 3,-16 M0,0 Q5,-8 8,-12"
                stroke="var(--exp-forestHi)" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.85" />
        </template>
      </g>
    </g>

    <!-- haze strips at chapter boundaries (aerial perspective) -->
    <rect v-for="(gw, i) in world.gateways" :key="'h' + i"
          x="0" :y="gw.y - 46" :width="world.W" height="120" fill="url(#exp-g-fade)" />

    <!-- slope shading along the mountain edges (west shadow / east light) -->
    <path :d="facetW" class="facet-shadow" />
    <path :d="facetE" class="facet-light" />
    </g><!-- /mountain body clip -->

    <!-- silhouette definition line -->
    <path :d="bodyD" class="body-edge" />

    <!-- volcanic dome, crater bowl and steam crown the peak -->
    <g class="band" :class="{ 'band-asleep': sleeping.includes(3) }">
      <path :d="deco.capD" fill="var(--exp-rockHi)" />
      <path :d="deco.capLightD" fill="#ffffff" opacity="0.14" />
      <path :d="deco.capShadeD" fill="#0d2118" opacity="0.13" />
      <ellipse :cx="deco.rim.x" :cy="deco.rim.y" rx="46" ry="11" fill="var(--exp-rockLo)" />
      <ellipse :cx="deco.rim.x" :cy="deco.rim.y + 2" rx="32" ry="7" fill="#2B2017" opacity="0.66" />
      <ellipse class="crater-glow" :cx="deco.rim.x" :cy="deco.rim.y + 3" rx="20" ry="4.2" fill="#FF7B3D" />
      <path v-for="(t, i) in deco.terraces" :key="'tc' + i" :d="t" class="terrace" />
      <g v-for="(v, i) in deco.vents" :key="'v' + i" class="vent" :transform="`translate(${v.x} ${v.y})`">
        <ellipse rx="7" ry="3" fill="var(--exp-rockLo)" />
        <circle class="steam s1" r="4" />
        <circle class="steam s2" r="3" />
      </g>
    </g>

    <!-- cloud wisps drifting across mountain and sky -->
    <g class="band" :class="{ 'band-asleep': sleeping.includes(2) }">
      <ellipse v-for="(cl, i) in deco.clouds" :key="'cl' + i" class="cloud"
               :cx="cl.x" :cy="cl.y" :rx="cl.rx" :ry="cl.ry"
               :style="{ animationDuration: cl.dur + 's', animationDelay: cl.delay + 's' }" />
    </g>

    <!-- trail -->
    <g class="trailg">
      <path :d="world.trailD" class="trail-under" />
      <path :d="world.trailD" class="trail-bed" />
      <path :d="world.trailD" class="trail-glow g1" :style="{ opacity: glowOpacity * 0.18 }" />
      <path :d="world.trailD" class="trail-glow g2" :style="{ opacity: glowOpacity * 0.4 }" />
      <path :d="world.trailD" class="trail-dash" />
      <path :d="world.trailD" class="trail-done" pathLength="100" :style="{ strokeDashoffset: doneOffset }" />
    </g>

    <!-- plank bridges carry the trail over the rivers -->
    <g v-for="(br, i) in deco.bridges" :key="'br' + i" class="dimmed"
       :transform="`translate(${br.x} ${br.y}) rotate(${br.angle})`">
      <rect x="-32" y="-13" width="64" height="26" rx="5" fill="#8A6A45" stroke="#5D4226" stroke-width="2.5" />
      <path d="M-20,-13 V13 M-7,-13 V13 M7,-13 V13 M20,-13 V13" stroke="#6E4F30" stroke-width="2.6" />
      <path d="M-32,-16 H32 M-32,16 H32" stroke="#5D4226" stroke-width="3.5" stroke-linecap="round" />
    </g>

    <!-- chapter gateways -->
    <g v-for="gw in world.gateways" :key="'gw' + gw.chapterIdx"
       class="gateway dimmed" :class="{ 'gw-locked': completedCount < gw.chapterIdx * 5 }"
       :transform="`translate(${gw.x} ${gw.y})`">
      <ellipse cx="0" cy="6" rx="46" ry="9" fill="rgba(10,24,8,.28)" />
      <rect x="-44" y="-58" width="7" height="64" rx="3" fill="#6E4F30" />
      <rect x="37" y="-58" width="7" height="64" rx="3" fill="#5D4226" />
      <path d="M-46,-54 Q0,-74 46,-54 L46,-46 Q0,-66 -46,-46 Z" fill="#8A6A45" stroke="#5D4226" stroke-width="2" />
      <rect x="-52" y="-46" width="104" height="20" rx="6" fill="#B0834E" stroke="#6E4F30" stroke-width="2.5" />
      <text x="0" y="-31.5" text-anchor="middle" class="gw-name">{{ gw.name }}</text>
      <text v-if="completedCount < gw.chapterIdx * 5" x="0" y="-6" text-anchor="middle" class="gw-lock">🔒</text>
    </g>

    <!-- landmarks — Tertiary rhythm: a big chapter anchor, then 4 checkpoints,
         repeating up the mountain to the Philippine-flag finale -->
    <g v-for="(n, i) in world.nodes" :key="n.taskId" :data-i="i" :transform="`translate(${n.x} ${n.y})`">
      <TrailLandmark
        :ref="(el) => (lmRefs[i] = el)"
        :task="tasksById[n.taskId]"
        :state="stateOf(i)"
        :variant="variantFor(i)"
        :anchor-kind="anchorKindFor(i)"
        :index="(i % 5) + 1"
        :total="5"
        :num="i + 1"
        :philippine="n.taskId === 'summit-finish'"
        :calm="calm"
        @activate="$emit('activate', $event)"
      />
    </g>

    <!-- the climber, waiting beside the active landmark -->
    <g class="climber dimmed" :style="climberStyle">
      <ellipse cx="0" cy="2" rx="12" ry="4" fill="rgba(10,24,8,.3)" />
      <line x1="7" y1="-2" x2="14" y2="-33" stroke="#3A2E22" stroke-width="2.5" stroke-linecap="round" />
      <ellipse cx="-8" cy="-22" rx="7" ry="9.5" fill="#C24B3A" />
      <circle cx="0" cy="-34" r="6.5" fill="#262629" />
      <path d="M-5,-29 q5,-3 10,0 l2,15 l-14,0 z" fill="#262629" />
      <rect x="-5" y="-15" width="5.5" height="16" rx="2.5" fill="#262629" />
      <rect x="1.5" y="-15" width="5.5" height="16" rx="2.5" fill="#1d1d20" />
    </g>

    <!-- foothill meadow grounds the mountain's base -->
    <path :d="meadow.back" fill="var(--exp-forestLo)" />
    <path :d="meadow.front" fill="var(--exp-forestDeep)" />

    <!-- night magic: fireflies over the forest -->
    <g v-if="nightMagic" class="nmagic">
      <circle v-for="(f, i) in world.fireflies" :key="'f' + i" class="ffly"
              :cx="f.x" :cy="f.y" r="2.4"
              :style="{ animationDuration: f.d + 's', animationDelay: -(i * 0.7) + 's' }" />
    </g>

    <!-- transient FX (xp float-ups, confetti) -->
    <g ref="fxG" class="fx" />
  </svg>
</template>

<script setup>
import { computed, ref } from 'vue'
import TrailLandmark from './TrailLandmark.vue'
import { ALL_TASKS, TASK_INDEX } from './expedition.js'
import { mulberry32 } from '../../shared/utils/rng.js'
import { NIGHT_MAGIC_AT } from './relight.js'

const props = defineProps({
  world: { type: Object, required: true },
  night: { type: Number, default: 0 },
  calm: { type: Boolean, default: false },
  lite: { type: Boolean, default: false },
  completedCount: { type: Number, default: 0 },
  sleeping: { type: Array, default: () => [] }, // chapterIdx[] currently offscreen
})
defineEmits(['activate'])

const tasksById = Object.fromEntries(ALL_TASKS.map((t) => [t.id, t]))

// linear unlock → a node's state falls out of its position vs completedCount
const stateOf = (i) => (i < props.completedCount ? 'completed' : i === props.completedCount ? 'active' : 'locked')

// Tertiary rhythm: each chapter opens with a big themed anchor, then four
// small checkpoints; stop #20 is the Philippine-flag finale.
const CHAPTER_ANCHORS = ['sign', 'waterfall', 'cave', 'camp']
const variantFor = (i) => (i % 5 === 0 || i === ALL_TASKS.length - 1 ? 'anchor' : 'node')
const anchorKindFor = (i) => (i === ALL_TASKS.length - 1 ? 'flag' : CHAPTER_ANCHORS[Math.floor(i / 5)] ?? 'sign')

const nightMagic = computed(() => props.night > NIGHT_MAGIC_AT && !props.calm && !props.lite)
const glowOpacity = computed(() => Math.max(0, Math.min(1, (props.night - NIGHT_MAGIC_AT) / 0.3)))

// completed portion of the trail (pathLength=100 trick)
const doneOffset = computed(() => {
  const i = Math.min(props.completedCount, props.world.nodes.length) - 1
  if (i < 0) return 100
  return 100 - (props.world.nodeLens[i] / props.world.totalLen) * 100
})

/** Interpolated body half-width at y (profile sorted bottom → top). */
function interpHalf(profile, yy) {
  if (yy >= profile[0].y) return profile[0].half
  for (let i = 0; i < profile.length - 1; i++) {
    const a = profile[i]
    const b = profile[i + 1]
    if (yy <= a.y && yy >= b.y) return a.half + (b.half - a.half) * ((a.y - yy) / (a.y - b.y || 1))
  }
  return profile[profile.length - 1].half
}

// the mountain silhouette (side view): left edge base→peak, right edge peak→base
const bodyD = computed(() => {
  const { profile, W } = props.world
  const left = profile.map((p) => `${W / 2 - p.half},${p.y}`)
  const right = [...profile].reverse().map((p) => `${W / 2 + p.half},${p.y}`)
  return `M ${left.join(' L ')} L ${right.join(' L ')} Z`
})

// slope shading strips along the profile edges
const facetW = computed(() => {
  const { profile, W } = props.world
  const outer = profile.map((p) => `${W / 2 - p.half - 8},${p.y}`)
  const inner = [...profile].reverse().map((p) => `${Math.round(W / 2 - p.half + Math.max(36, p.half * 0.14))},${p.y}`)
  return `M ${outer.join(' L ')} L ${inner.join(' L ')} Z`
})
const facetE = computed(() => {
  const { profile, W } = props.world
  const outer = profile.map((p) => `${W / 2 + p.half + 8},${p.y}`)
  const inner = [...profile].reverse().map((p) => `${Math.round(W / 2 + p.half - Math.max(28, p.half * 0.1))},${p.y}`)
  return `M ${outer.join(' L ')} L ${inner.join(' L ')} Z`
})

// foothill meadow grounding the base (full width, in front of the body)
const meadow = computed(() => {
  const { W, H } = props.world
  return {
    back: `M0,${H} L0,${H - 64} Q ${W * 0.22},${H - 96} ${W * 0.5},${H - 72} Q ${W * 0.78},${H - 48} ${W},${H - 84} L ${W},${H} Z`,
    front: `M0,${H} L0,${H - 30} Q ${W * 0.3},${H - 58} ${W * 0.55},${H - 34} Q ${W * 0.8},${H - 14} ${W},${H - 40} L ${W},${H} Z`,
  }
})

const propsByBand = computed(() => {
  const by = props.world.bands.map(() => [])
  const riverYs = deco.value.rivers.map((r) => r.y)
  const riverBandIdx = props.world.bands.find((b) => b.biome === 'river')?.chapterIdx
  for (const p of props.world.props) {
    // keep trees and ferns out of the water
    if (p.band === riverBandIdx && riverYs.some((ry) => Math.abs(p.y - ry) < 34)) continue
    by[p.band]?.push(p)
  }
  return by
})

// climber waits a step beside the active landmark (summit node when done)
const climberStyle = computed(() => {
  const n = props.world.nodes[Math.min(props.completedCount, props.world.nodes.length - 1)]
  const side = n.x > props.world.W / 2 ? -34 : 34
  return {
    transform: `translate(${n.x + side}px, ${n.y + 4}px)`,
    transition: props.calm ? 'none' : 'transform 0.85s cubic-bezier(0.34, 1.06, 0.5, 1)',
  }
})

/* ── procedural decorations (seeded → identical every visit) ── */
const deco = computed(() => {
  const { W, H, bands, samples, nodes, gateways, profile } = props.world
  const rng = mulberry32(20260612)
  const halfAtY = (yy) => interpHalf(profile, yy)

  const ridge = (y, side, spanF, h) => {
    const span = W * spanF
    const x0 = side < 0 ? -30 : W + 30 - span
    let d = `M ${x0} ${y}`
    const peaks = 4
    for (let k = 1; k <= peaks; k++) {
      const px = x0 + (span * k) / peaks
      const py = y - h * (0.45 + rng() * 0.55) * (k === peaks ? 0.3 : 1)
      d += ` L ${(px - span / peaks / 2).toFixed(0)} ${py.toFixed(0)} L ${px.toFixed(0)} ${y}`
    }
    return d + ' Z'
  }
  // distant slopes peek out of the haze at each chapter boundary, where
  // "the next zone in the distance" makes spatial sense — baselines are
  // tucked under the haze strip so no hard edge shows
  const ridgeSets = gateways.map((gw, i) => ({
    anchor: gw.y,
    far: [
      { d: ridge(gw.y + 38, i % 2 ? 1 : -1, 0.52 + rng() * 0.16, 130 + rng() * 40), op: 0.26 + rng() * 0.1 },
      { d: ridge(gw.y + 40, i % 2 ? -1 : 1, 0.4 + rng() * 0.12, 100 + rng() * 30), op: 0.2 + rng() * 0.1 },
    ],
    mid: [{ d: ridge(gw.y + 46, i % 2 ? 1 : -1, 0.34 + rng() * 0.1, 70 + rng() * 26), op: 0.18 + rng() * 0.08 }],
  }))

  // painterly ground texture: soft light/dark blobs per band (Grade 4-6 trick)
  const TEXTURE_TOKENS = {
    rainforest: ['forestHi', 'forestDeep'],
    river: ['forestHi', 'forestDeep'],
    highlands: ['forestHi', 'rockLo'],
    summit: ['rockHi', 'rockLo'],
  }
  const texture = bands.map(() => [])
  for (const band of bands) {
    const [lightTok, darkTok] = TEXTURE_TOKENS[band.biome]
    const n = Math.round((W * (band.yBottom - band.yTop)) / 21000)
    for (let i = 0; i < n; i++) {
      const light = rng() < 0.5
      const ty = Math.round(band.yTop + rng() * (band.yBottom - band.yTop))
      texture[band.chapterIdx].push({
        x: Math.round(W / 2 + (rng() * 2 - 1) * Math.max(40, halfAtY(ty) - 20)),
        y: ty,
        rx: 55 + rng() * 110,
        ry: 24 + rng() * 55,
        rot: Math.round(rng() * 180),
        light, lightTok, darkTok,
        op: light ? 0.06 + rng() * 0.06 : 0.05 + rng() * 0.07,
      })
    }
  }

  // jungle walls: chunky canopy scallops hugging the mountain's slope edges
  const jungle = bands.map(() => [])
  for (const band of bands) {
    if (band.biome !== 'rainforest' && band.biome !== 'river') continue
    for (let y = band.yBottom - 30; y > band.yTop + 30; y -= 50 + rng() * 32) {
      for (const side of [0, 1]) {
        if (rng() < 0.15) continue
        const depth = 26 + rng() * 70
        const edge = halfAtY(y)
        jungle[band.chapterIdx].push({
          x: Math.round(side ? W / 2 + edge - depth * 0.5 - rng() * 12 : W / 2 - edge + depth * 0.5 + rng() * 12),
          y: y + (rng() - 0.5) * 26,
          rx: 48 + rng() * 42,
          ry: 30 + rng() * 24,
          hi: rng() < 0.3,
          op: 0.72 + rng() * 0.28,
        })
      }
    }
  }

  // rivers: two meanders across the river band, each shifted to the candidate
  // line that stays clearest of the landmarks so water never swallows a task
  const rivers = []
  const riverBand = bands.find((b) => b.biome === 'river')
  if (riverBand) {
    const span = riverBand.yBottom - riverBand.yTop
    for (const candidates of [[0.3, 0.38, 0.24], [0.66, 0.58, 0.74]]) {
      let ry = null
      let bestClearance = -1
      for (const f of candidates) {
        const y = riverBand.yTop + span * f
        const clearance = Math.min(...nodes.map((n) => Math.abs(n.y - y)))
        if (clearance > bestClearance) { bestClearance = clearance; ry = y }
        if (clearance >= 76) { ry = y; break }
      }
      const phase = rng() * 6
      let d = `M -24 ${ry.toFixed(0)}`
      for (let x = 0; x <= W + 24; x += 36) {
        d += ` L ${x} ${(ry + Math.sin(x * 0.016 + phase) * 13).toFixed(1)}`
      }
      rivers.push({ d, y: ry })
    }
  }

  // bridges: nearest trail sample to each river line
  const bridges = []
  for (const rv of rivers) {
    let best = null
    for (let si = 1; si < samples.length - 1; si++) {
      const s = samples[si]
      const dy = Math.abs(s.y - rv.y)
      if (!best || dy < best.dy) best = { s, si, dy }
    }
    if (best && best.dy < 60) {
      const a = samples[best.si - 1]
      const b = samples[best.si + 1]
      bridges.push({ x: best.s.x, y: best.s.y, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI })
    }
  }

  // clouds drifting through the highlands
  const clouds = []
  const hb = bands.find((b) => b.biome === 'highlands')
  if (hb) {
    for (let i = 0; i < 4; i++) {
      clouds.push({
        x: rng() * W,
        y: hb.yTop + 60 + rng() * (hb.yBottom - hb.yTop - 120),
        rx: 60 + rng() * 60,
        ry: 12 + rng() * 9,
        dur: 26 + rng() * 18,
        delay: -rng() * 30,
      })
    }
  }

  // summit crown: a smooth volcanic dome growing out of the body's top, a
  // carved crater bowl, sun/shade planes and eroded rock terraces — all
  // béziers, no hard polygon edges
  const halfTop = profile[profile.length - 1].half
  const yTop = profile[profile.length - 1].y
  const cx = W / 2
  const apexY = Math.max(46, yTop - 132)
  const capD =
    `M ${cx - halfTop - 3} ${yTop + 36}` +
    ` C ${cx - halfTop + 32} ${yTop - 44}, ${cx - 148} ${apexY + 64}, ${cx - 64} ${apexY + 9}` +
    ` Q ${cx - 38} ${apexY} ${cx - 26} ${apexY + 4}` +
    ` Q ${cx} ${apexY + 11} ${cx + 26} ${apexY + 4}` +
    ` Q ${cx + 40} ${apexY} ${cx + 66} ${apexY + 9}` +
    ` C ${cx + 150} ${apexY + 66}, ${cx + halfTop - 32} ${yTop - 44}, ${cx + halfTop + 3} ${yTop + 36} Z`
  const capLightD =
    `M ${cx - 24} ${apexY + 6}` +
    ` C ${cx - 96} ${apexY + 80}, ${cx - halfTop * 0.7} ${yTop - 10}, ${cx - halfTop + 8} ${yTop + 36}` +
    ` L ${cx - 36} ${yTop + 36} Z`
  const capShadeD =
    `M ${cx + 28} ${apexY + 6}` +
    ` C ${cx + 100} ${apexY + 82}, ${cx + halfTop * 0.7} ${yTop - 8}, ${cx + halfTop - 6} ${yTop + 36}` +
    ` L ${cx + 40} ${yTop + 36} Z`
  const terraces = [
    `M ${cx - halfTop * 0.72} ${yTop + 98} Q ${cx} ${yTop + 62} ${cx + halfTop * 0.72} ${yTop + 102}`,
    `M ${cx - halfTop * 0.5} ${yTop + 154} Q ${cx + 24} ${yTop + 122} ${cx + halfTop * 0.56} ${yTop + 157}`,
  ]
  const rim = { x: cx, y: apexY + 5 }
  const vents = [
    { x: cx - 24, y: apexY + 11 },
    { x: cx + 32, y: apexY + 14 },
  ]

  return { ridgeSets, texture, jungle, rivers, bridges, clouds, capD, capLightD, capShadeD, terraces, rim, vents }
})

/* ── transient FX, spawned imperatively (removed when done) ── */
const fxG = ref(null)
const farG = ref(null)
const midG = ref(null)
const lmRefs = ref([])

const SVG_NS = 'http://www.w3.org/2000/svg'
function el(tag, attrs, parent) {
  const n = document.createElementNS(SVG_NS, tag)
  for (const k in attrs) n.setAttribute(k, String(attrs[k]))
  if (parent) parent.appendChild(n)
  return n
}

/** +XP float and confetti burst at a node — called by the dashboard. */
function playComplete(taskId, xpGained) {
  const fx = fxG.value
  const entry = TASK_INDEX.get(taskId)
  const node = props.world.nodes[entry?.globalIndex ?? -1]
  if (!fx || !node) return
  const t = el('text', { x: node.x, y: node.y - 70, 'text-anchor': 'middle', class: 'fx-xp' }, fx)
  t.textContent = `+${xpGained} XP`
  t.animate(
    [
      { transform: 'translateY(8px)', opacity: 0 },
      { transform: 'translateY(-8px)', opacity: 1, offset: 0.25 },
      { transform: 'translateY(-40px)', opacity: 0 },
    ],
    { duration: 1300, easing: 'ease-out' },
  ).onfinish = () => t.remove()

  if (props.calm) return
  const colors = ['#F9D03F', '#F4C542', '#E8543F', '#6BCBFF', '#80ED99']
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2
    const r = 26 + Math.random() * 44
    const c = el('rect', { x: node.x - 3, y: node.y - 34, width: 6, height: 6, rx: 1.5, fill: colors[i % colors.length] }, fx)
    c.animate(
      [
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.7 + 34}px) rotate(${Math.random() * 320}deg)`, opacity: 0 },
      ],
      { duration: 750 + Math.random() * 350, easing: 'cubic-bezier(.2,.6,.4,1)' },
    ).onfinish = () => c.remove()
  }
}

function focusNode(i) {
  lmRefs.value[i]?.$el?.focus?.()
}

/** Locked-tap feedback: restart the wiggle animation on a landmark. */
function wiggleNode(i) {
  const root = lmRefs.value[i]?.$el
  if (!root) return
  root.classList.remove('wiggle')
  void root.getBoundingClientRect() // reflow so the animation restarts
  root.classList.add('wiggle')
}

defineExpose({ playComplete, focusNode, wiggleNode, farG, midG })
</script>

<style scoped>
.mscene { display: block; width: 100%; height: 100%; pointer-events: none; user-select: none; }

.layer-far, .layer-mid { will-change: transform; }

/* mountain silhouette + slope shading */
.body-edge { fill: none; stroke: rgba(13, 33, 24, 0.3); stroke-width: 2.5; }
.facet-shadow { fill: #0d2118; opacity: 0.2; }
.facet-light { fill: #ffffff; opacity: 0.07; }

/* trail */
.trail-under { fill: none; stroke: rgba(20, 14, 6, 0.3); stroke-width: 30; stroke-linecap: round; transform: translateY(5px); }
.trail-bed { fill: none; stroke: var(--exp-trailBed); stroke-width: 24; stroke-linecap: round; }
.trail-dash { fill: none; stroke: var(--exp-trailDash); stroke-width: 5.5; stroke-linecap: round; stroke-dasharray: 1 14; }
.trail-glow { fill: none; stroke: var(--exp-glow); stroke-linecap: round; transition: opacity 1.2s ease; }
.trail-glow.g1 { stroke-width: 26; }
.trail-glow.g2 { stroke-width: 12; }
.trail-done { fill: none; stroke: var(--exp-glow); stroke-width: 6.5; stroke-linecap: round; stroke-dasharray: 100; }
.mscene:not(.calm) .trail-done { transition: stroke-dashoffset 0.8s cubic-bezier(0.34, 1.06, 0.5, 1); }

/* river */
.river-water { fill: none; stroke: var(--exp-water); stroke-width: 22; stroke-linecap: round; opacity: 0.95; }
.river-foam { fill: none; stroke: var(--exp-waterFoam); stroke-width: 3.4; stroke-linecap: round; stroke-dasharray: 10 16; opacity: 0.75; }
.mscene:not(.calm) .river-foam { animation: riverFlow 2.8s linear infinite; }
@keyframes riverFlow { to { stroke-dashoffset: -26; } }

/* clouds + steam */
.cloud { fill: #ffffff; opacity: 0.16; }
.mscene:not(.calm) .cloud { animation: cloudDrift linear infinite; }
@keyframes cloudDrift { from { transform: translateX(-70px); } to { transform: translateX(70px); } }
/* eroded rock terraces give the crown structure */
.terrace { fill: none; stroke: var(--exp-rockLo); stroke-width: 5; stroke-linecap: round; opacity: 0.45; }
/* faint magma glow in the crater — night only */
.crater-glow { opacity: calc(var(--exp-night, 0) * 0.4); transition: opacity 1.2s ease; }

.steam { fill: #e8edf2; opacity: 0; }
.mscene:not(.calm) .steam.s1 { animation: steamUp 3.2s ease-out infinite; }
.mscene:not(.calm) .steam.s2 { animation: steamUp 3.2s ease-out 1.6s infinite; }
@keyframes steamUp {
  0% { transform: translateY(0) scale(0.8); opacity: 0; }
  20% { opacity: 0.4; }
  100% { transform: translateY(-34px) scale(1.6); opacity: 0; }
}

/* gateways */
.gateway .gw-name { fill: #42290E; font-size: 13px; font-weight: 800; letter-spacing: 0.4px; }
.gateway .gw-lock { font-size: 13px; }
.gateway.gw-locked { opacity: 0.78; }

/* night fireflies */
.ffly { fill: var(--exp-glow); transform-box: fill-box; transform-origin: center; }
.mscene:not(.calm) .ffly { animation-name: fflyDance; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
@keyframes fflyDance {
  0%, 100% { opacity: 0.12; transform: translate(0, 0); }
  35% { opacity: 0.95; transform: translate(7px, -9px); }
  70% { opacity: 0.4; transform: translate(-6px, -16px); }
}

/* fx */
.fx :deep(.fx-xp), .fx .fx-xp { font-size: 21px; font-weight: 800; fill: #fff; stroke: rgba(20, 30, 8, 0.65); stroke-width: 3.5; paint-order: stroke; }

/* offscreen bands: stop paying for idle animation */
.band-asleep * { animation-play-state: paused !important; }

/* fixed-colour art (wood, tents, climber) dims with the night — small
   fill-box filter surfaces only, never on large terrain geometry */
.dimmed { filter: brightness(calc(1 - var(--exp-night, 0) * 0.35)) saturate(calc(1 - var(--exp-night, 0) * 0.2)); }

/* climber */
.climber { will-change: transform; }
</style>
