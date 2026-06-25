/**
 * useAuroraGenerator — procedural aurora content.
 *
 * Produces a fresh, never-quite-repeating aurora each time: a weighted variant,
 * a blended colour set, a field of "curtain" ribbons with incommensurate
 * animation timings (so the motion never visibly loops), plus the environmental
 * glow + cloud-tint signals. No assets, no per-frame math.
 */
import { budgetFor, type QualityTier } from './useAuroraAnimation'

export type AuroraVariant = 'common' | 'rare' | 'legendary'
export type AuroraLevel = 'low' | 'medium' | 'high' | 'legendary'

export interface AuroraRibbon {
  id: number
  x: number            // % center
  width: number        // cqw
  height: number       // % of aurora band
  top: number          // % within band
  colorA: string
  colorB: string
  blur: number         // px
  skew: number         // deg (sway amplitude)
  drift: number        // px (horizontal drift amplitude)
  scaleLo: number
  scaleHi: number
  opLo: number
  opHi: number
  driftDur: number     // s
  swayDur: number      // s
  breatheDur: number   // s
  shimmerDur: number   // s
  delay: number        // s (de-sync each ribbon)
  baseOpacity: number
}

export interface AuroraData {
  variant: AuroraVariant
  level: AuroraLevel
  intensity: number          // 0..1 overall strength
  colors: string[]
  ribbons: AuroraRibbon[]
  glowColor: string          // dominant tone for ambient sky glow
  gold: boolean
  sparkles: boolean
  sparkleCount: number
  cloudTint: { color: string; strength: number }
  durationMs: number         // hold time
  fadeInMs: number
  fadeOutMs: number
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
function pickSome<T>(arr: T[], n: number): T[] {
  const pool = [...arr]
  const out: T[] = []
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  return out
}

// soft, heavenly palettes — never harsh neon
const GREENS = ['#3ef0a8', '#2fe6c4', '#62f0b6', '#7df0c8']
const BLUES = ['#4fd6ff', '#6ab8ff', '#54c9f0', '#82d4ff']
const PURPLES = ['#b69bff', '#9a6bff', '#a98aff', '#caa6ff']
const PINKS = ['#ff8ad0', '#f29be0', '#ff9ec4', '#e08aff']
const GOLD = ['#ffe6a6', '#fff0c8', '#ffd98a']

/** Weighted variant draw — common 80% / rare 18% / legendary 2%. */
export function pickVariant(): AuroraVariant {
  const r = Math.random()
  if (r < 0.02) return 'legendary'
  if (r < 0.2) return 'rare'
  return 'common'
}

/** Procedurally choose a blended colour set for the variant. */
export function pickColors(variant: AuroraVariant): string[] {
  if (variant === 'legendary') {
    return [pick(GREENS), pick(BLUES), pick(PURPLES), pick(PINKS), pick(GOLD)]
  }
  if (variant === 'rare') {
    return [...pickSome(PURPLES, 2), pick(PINKS), pick(BLUES)]
  }
  // common — emerald / turquoise / cyan / sky blue
  return [...pickSome(GREENS, 2), ...pickSome(BLUES, 1 + Math.round(Math.random()))]
}

function levelFor(variant: AuroraVariant): AuroraLevel {
  if (variant === 'legendary') return 'legendary'
  if (variant === 'rare') return Math.random() < 0.5 ? 'high' : 'medium'
  return Math.random() < 0.55 ? 'medium' : 'low'
}

const LEVEL_INTENSITY: Record<AuroraLevel, number> = { low: 0.5, medium: 0.68, high: 0.84, legendary: 1 }

/** Build the full aurora descriptor for the current quality tier. */
export function generateAurora(quality: QualityTier, forcedVariant?: AuroraVariant): AuroraData {
  const budget = budgetFor(quality)
  const variant = forcedVariant ?? pickVariant()
  const level = levelFor(variant)
  const intensity = LEVEL_INTENSITY[level]
  const colors = pickColors(variant)

  const wanted = variant === 'legendary' ? 8 : variant === 'rare' ? 6 : 5
  const count = Math.max(2, Math.min(budget.maxRibbons, Math.round(wanted * (0.7 + intensity * 0.4))))

  const ribbons: AuroraRibbon[] = []
  for (let i = 0; i < count; i++) {
    const [colorA, colorB] = pickSome(colors, 2).length === 2 ? pickSome(colors, 2) : [colors[0], colors[0]]
    ribbons.push({
      id: i,
      x: (i / count) * 100 + rand(-6, 6),
      width: rand(9, 19),                 // narrow → distinct curtains, not blobs
      height: rand(52, 86),
      top: rand(-26, -6),                 // hang from above → concentrated in the upper sky
      colorA: colorA ?? colors[0],
      colorB: colorB ?? colors[colors.length - 1],
      blur: Math.min(budget.maxBlur, rand(8, 16)),
      skew: rand(5, 13),
      drift: rand(20, 64),
      scaleLo: rand(0.82, 0.96),
      scaleHi: rand(1.06, 1.26),
      opLo: rand(0.16, 0.3) * intensity,
      opHi: rand(0.42, 0.68) * intensity, // translucent → layered glow rather than a wash
      // prime-ish, incommensurate durations → the combined motion never loops visibly
      driftDur: rand(26, 46),
      swayDur: rand(17, 33),
      breatheDur: rand(11, 23),
      shimmerDur: rand(7, 15),
      delay: rand(-20, 0),
      baseOpacity: 1,
    })
  }

  const glowColor = colors[0]
  const gold = variant === 'legendary'
  const sparkles = variant === 'legendary' && budget.sparkles
  const sparkleCount = sparkles ? (quality === 'high' ? 26 : 16) : 0
  const cloudStrength = (variant === 'legendary' ? 0.5 : variant === 'rare' ? 0.32 : 0.2) * intensity

  return {
    variant, level, intensity, colors, ribbons,
    glowColor,
    gold, sparkles, sparkleCount,
    cloudTint: { color: glowColor, strength: cloudStrength },
    durationMs: Math.round(rand(2, 8) * 60_000),   // 2–8 minutes
    fadeInMs: Math.round(rand(18, 40) * 1000),
    fadeOutMs: Math.round(rand(20, 44) * 1000),
  }
}
