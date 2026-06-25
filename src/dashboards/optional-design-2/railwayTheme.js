/**
 * Manila Railway Adventure — day/night palette (--rw-* CSS variables).
 * Mixed by the sky engine's nightAmount, exactly like the expedition's
 * relight system: one world, re-lit from sunrise to city-lights.
 */
import { lerpColor } from '../../shared/utils/colors.js'

export const RW_DAY = {
  ground: '#C9B690',     // plaza / ballast ground
  groundAlt: '#A8BF74',  // grassy ground (nature)
  stone: '#D8C5A0',      // heritage walls / cobble
  bldA: '#E8D5B0',       // light building face
  bldB: '#C9A77C',       // mid building face
  bldC: '#9A7E5E',       // far silhouette
  glass: '#A8CCE0',      // metro glass / future panels
  foliageHi: '#8FC470',
  foliageLo: '#4F8F4E',
  water: '#6FC1E8',
  waterFoam: '#D8F4FF',
  rail: '#7A828E',       // steel
  tie: '#6E4F30',        // sleepers
  glow: '#FFD86B',       // lamps, lit windows, gold progress
  neon: '#37D9C8',       // future accents
}

export const RW_NIGHT = {
  ground: '#2B3650',
  groundAlt: '#22384E',
  stone: '#33405E',
  bldA: '#2A3A56',
  bldB: '#22304A',
  bldC: '#18253C',
  glass: '#1E3450',
  foliageHi: '#2E4F63',
  foliageLo: '#1D3549',
  water: '#3A6F9E',
  waterFoam: '#9FD8FF',
  rail: '#55607A',
  tie: '#2E3A57',
  glow: '#FFE9A3',
  neon: '#4DF0DE',
}

export const RW_KEYS = Object.keys(RW_DAY)

/** Mix day → night by t = nightAmount; returns CSS custom properties. */
export function railwayVars(nightAmount) {
  const t = Math.max(0, Math.min(1, nightAmount || 0))
  const vars = {}
  for (const k of RW_KEYS) {
    vars[`--rw-${k}`] = t <= 0 ? RW_DAY[k] : t >= 1 ? RW_NIGHT[k] : lerpColor(RW_DAY[k], RW_NIGHT[k], t)
  }
  vars['--rw-night'] = String(t)
  return vars
}
