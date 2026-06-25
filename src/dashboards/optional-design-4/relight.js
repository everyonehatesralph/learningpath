/**
 * Expedition relighting — one painterly mountain, re-lit by the sky.
 *
 * The DAY palette lives in useDesignSettings (user-editable via DesignPanel);
 * this module owns the hand-tuned NIGHT counterparts and mixes the two by the
 * sky engine's nightAmount into CSS variables (--exp-*) on the scene root.
 * Light theme → day, Dark → night magic, Live → real Manila cycle in between.
 */
import { lerpColor } from '../../shared/utils/colors.js'

/**
 * Editable DAY palette defaults (16 tokens). useDesignSettings clones these
 * into `design.expedition` so the DesignPanel can retune them; the night set
 * below is hand-tuned and fixed.
 */
export const DAY_PALETTE = {
  skyHaze: '#CFE8D8',
  ridgeFar: '#9CB9AE',
  ridgeNear: '#72988A',
  forestHi: '#79B583',
  forestMid: '#4F9762',
  forestLo: '#37724A',
  forestDeep: '#27583A',
  canopy: '#2C6440',
  rockHi: '#BCB1A1',
  rockMid: '#948979',
  rockLo: '#6A5F51',
  trailBed: '#7D6648',
  trailDash: '#E9D8B8',
  water: '#7CC3E8',
  waterFoam: '#D8F4FF',
  glow: '#FFD86B',
}

/** Night counterparts for every day token: cooled, darkened, moon-lit. */
export const NIGHT_PALETTE = {
  skyHaze: '#16243a',
  ridgeFar: '#243750',
  ridgeNear: '#1d2f46',
  forestHi: '#2e4f63',
  forestMid: '#243f54',
  forestLo: '#1b3247',
  forestDeep: '#14273a',
  canopy: '#182f42',
  rockHi: '#4d5a76',
  rockMid: '#3b4763',
  rockLo: '#2b3650',
  trailBed: '#33405e',
  trailDash: '#9fd8ff',
  water: '#3a6f9e',
  waterFoam: '#bfe6ff',
  glow: '#ffe9a3',
}

export const TOKEN_KEYS = Object.keys(NIGHT_PALETTE)

/** Threshold above which the night-magic layer (fireflies, glow) wakes up. */
export const NIGHT_MAGIC_AT = 0.6

/**
 * Mix the editable day palette toward night by t = nightAmount ∈ [0,1].
 * Returns a style object of CSS custom properties for the scene root.
 */
export function paletteVars(dayPalette, nightAmount) {
  const t = Math.max(0, Math.min(1, nightAmount || 0))
  const vars = {}
  for (const key of TOKEN_KEYS) {
    const day = dayPalette[key] || NIGHT_PALETTE[key]
    vars[`--exp-${key}`] = t <= 0 ? day : t >= 1 ? NIGHT_PALETTE[key] : lerpColor(day, NIGHT_PALETTE[key], t)
  }
  vars['--exp-night'] = String(t)
  return vars
}
