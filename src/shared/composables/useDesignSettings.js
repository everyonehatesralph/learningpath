/**
 * useDesignSettings — live, user-editable "design" knobs for the two themeable
 * dashboards, persisted to localStorage so tweaks survive reloads:
 *   • cosmos     → Grade 10-12 galaxy (density, hue, glow, …)
 *   • atmosphere → Grade 7-9 layers (band colours, earth/node size, …)
 *
 * Components read straight from the reactive `design` object; the DesignPanel
 * writes to it. Defaults come from the anchors file so "Reset" restores the
 * original look.
 */
import { reactive, watch } from 'vue'
import { BANDS, SPACE_COLOR, LABEL_COLOR, EARTH, NODE_SIZE, NODE_COLOR } from '../data/atmosphereAnchors.js'
import {
  BANDS as BANDS5, SPACE_COLOR as SPACE_COLOR5, LABEL_COLOR as LABEL_COLOR5,
  EARTH as EARTH5, NODE_SIZE as NODE_SIZE5, NODE_COLOR as NODE_COLOR5,
} from '../../dashboards/optional-design-5/atmosphereAnchors5.js'
import { DAY_PALETTE } from '../../dashboards/optional-design-4/relight.js'

const KEY = 'peech.design'

// Grade 10-12 cosmos — matches the original cosmosProps in App.vue.
const COSMOS_DEFAULTS = {
  density: 1.5,
  hueShift: 250,
  saturation: 0.6,
  glowIntensity: 0.34,
  twinkleIntensity: 0.45,
  starSpeed: 0.4,
  rotationSpeed: 0.04,
  speed: 1,
  repulsionStrength: 0.5,
  mouseInteraction: true,
  mouseRepulsion: true,
}

// Tertiary galaxy — monochrome, calm. Values dialled in via the Galaxy design
// panel and baked here so they're the default look AND the "Reset" baseline.
const TERTIARY_DEFAULTS = {
  density: 2,
  hueShift: 140,
  saturation: 0,
  glowIntensity: 0.16,
  twinkleIntensity: 0.16,
  starSpeed: 0.5,
  rotationSpeed: 0.01,
  speed: 0.05,
  repulsionStrength: 0.5,
  mouseInteraction: false,
  mouseRepulsion: true,
}

// Grade 7-9 "Route to Success" — Mount Apo (Philippines): a tropical forested
// volcano. Lower ~70% is rainforest green, upper ~30% is volcanic rock. Distant
// ridges are hazy green-blue (atmospheric perspective) — NOT snow.
const ROUTE_DEFAULTS = {
  ridgeFar: '#9CB9AE',    // hazy distant ridge (far)
  ridgeNear: '#72988A',   // hazy distant ridge (near)
  forestLight: '#79B583', // sunlit forest face
  forestMid: '#4F9762',   // mid forest
  forestShadow: '#37724A',// shadowed forest
  forestDeep: '#27583A',  // deepest forest / foreground
  rockLight: '#BCB1A1',   // sunlit summit rock
  rockMid: '#948979',     // mid rock
  rockShadow: '#6A5F51',  // shadowed rock
  trail: '#3E3326',       // earthen trail
  node: '#E63946',        // checkpoints + summit flag
}

// Grade 7-9 "Mount Apo Expedition" — the editable DAY palette (16 tokens).
// Day defaults + fixed night counterparts live in expedition/relight.js; the
// live scene mixes day → night by the sky engine's nightAmount.
const EXPEDITION_DEFAULTS = DAY_PALETTE

// Optional Design 2 atmosphere — colours + sizes (positions stay in the anchors file).
const ATMO_DEFAULTS = {
  bandColors: BANDS.map((b) => b.color), // inner → outer (5)
  spaceColor: SPACE_COLOR,
  labelColor: LABEL_COLOR,
  earthSize: EARTH.size,
  nodeSize: NODE_SIZE,
  nodeColor: NODE_COLOR,
}

// Optional Design 5 — FROZEN snapshot of the atmosphere, fully independent of
// OD2 (its own anchors5 source), so redesigning OD2 never touches it.
const ATMO5_DEFAULTS = {
  bandColors: BANDS5.map((b) => b.color),
  spaceColor: SPACE_COLOR5,
  labelColor: LABEL_COLOR5,
  earthSize: EARTH5.size,
  nodeSize: NODE_SIZE5,
  nodeColor: NODE_COLOR5,
}

const clone = (o) => JSON.parse(JSON.stringify(o))

function load() {
  const base = {
    cosmos: clone(COSMOS_DEFAULTS), tertiary: clone(TERTIARY_DEFAULTS),
    atmosphere: clone(ATMO_DEFAULTS), atmosphere5: clone(ATMO5_DEFAULTS),
    route: clone(ROUTE_DEFAULTS), expedition: clone(EXPEDITION_DEFAULTS),
  }
  // merge a saved atmosphere-shaped section over its defaults (band array length-guarded)
  const mergeAtmo = (saved, target) => {
    if (!saved) return
    if (Array.isArray(saved.bandColors) && saved.bandColors.length === target.bandColors.length) {
      target.bandColors = saved.bandColors
    }
    for (const k of ['spaceColor', 'labelColor', 'earthSize', 'nodeSize', 'nodeColor']) {
      if (saved[k] !== undefined) target[k] = saved[k]
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}')
    if (saved.cosmos) Object.assign(base.cosmos, saved.cosmos)
    if (saved.tertiary) Object.assign(base.tertiary, saved.tertiary)
    if (saved.route) Object.assign(base.route, saved.route)
    if (saved.expedition) {
      // merge known tokens only, so palette renames never resurrect stale keys
      for (const k of Object.keys(EXPEDITION_DEFAULTS)) {
        if (saved.expedition[k] !== undefined) base.expedition[k] = saved.expedition[k]
      }
    }
    mergeAtmo(saved.atmosphere, base.atmosphere)
    mergeAtmo(saved.atmosphere5, base.atmosphere5)
  } catch { /* corrupt storage → defaults */ }
  return base
}

export const design = reactive(load())

// debounced persist on any change
let saveT = null
watch(
  design,
  () => {
    clearTimeout(saveT)
    saveT = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(design)) } catch { /* quota / private mode */ }
    }, 150)
  },
  { deep: true },
)

export function resetCosmos() { Object.assign(design.cosmos, clone(COSMOS_DEFAULTS)) }
export function resetTertiary() { Object.assign(design.tertiary, clone(TERTIARY_DEFAULTS)) }
export function resetRoute() { Object.assign(design.route, clone(ROUTE_DEFAULTS)) }
export function resetExpedition() { Object.assign(design.expedition, clone(EXPEDITION_DEFAULTS)) }
export function resetAtmosphere() {
  Object.assign(design.atmosphere, clone(ATMO_DEFAULTS))
  design.atmosphere.bandColors = clone(ATMO_DEFAULTS.bandColors)
}
export function resetAtmosphere5() {
  Object.assign(design.atmosphere5, clone(ATMO5_DEFAULTS))
  design.atmosphere5.bandColors = clone(ATMO5_DEFAULTS.bandColors)
}

export { COSMOS_DEFAULTS, TERTIARY_DEFAULTS, ATMO_DEFAULTS, ATMO5_DEFAULTS, ROUTE_DEFAULTS, EXPEDITION_DEFAULTS }
