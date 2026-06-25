/**
 * useSkyColors — procedural sky palette for the Cartoon Heaven.
 *
 * A small table of hand-tuned colour "anchors" placed along the 24-hour clock.
 * For any continuous hour we find the two surrounding anchors and linearly
 * interpolate every channel, so the sky melts from one phase to the next and
 * is *never* abrupt. Premium-cartoon palette (Duolingo / Sky / Monument Valley
 * vibe): bright, soft, uplifting — not realistic, not anime, not pixel art.
 */
import { computed, type Ref } from 'vue'

export interface SkyPalette {
  /** Five vertical gradient stops, zenith → horizon. */
  skyTop: string
  skyUpper: string
  skyMid: string
  skyLower: string
  skyBottom: string
  /** Sun + glow + cloud tints. */
  sun: string
  sunGlow: string
  cloud: string
  cloudShade: string
  /** Atmospheric overlays. */
  ambient: string
  haze: string
  star: string
}

export interface SkyScalars {
  /** 0 (day) → 1 (deep night). Drives stars, moon, nebula. */
  nightAmount: number
  starOpacity: number
  sunOpacity: number
  moonOpacity: number
  hazeOpacity: number
}

export type SkyColors = SkyPalette & SkyScalars

type Anchor = SkyColors & { at: number }

/** Keyframes around the clock. Order matters; `at` is the hour. 24 mirrors 0. */
const ANCHORS: Anchor[] = [
  // ── Deep night ───────────────────────────────────────────────────────────
  {
    at: 0, skyTop: '#070b1f', skyUpper: '#0c1230', skyMid: '#131a3f', skyLower: '#1b2550', skyBottom: '#243066',
    sun: '#cdd6ff', sunGlow: '#39406f', cloud: '#37427c', cloudShade: '#222c58', ambient: '#0a1030', haze: '#1c2658', star: '#dfe6ff',
    nightAmount: 1, starOpacity: 1, sunOpacity: 0, moonOpacity: 1, hazeOpacity: 0.18,
  },
  // ── Astronomical dawn ──────────────────────────────────────────────────────
  {
    at: 4.8, skyTop: '#11163a', skyUpper: '#1d1f4e', skyMid: '#34245e', skyLower: '#4d2b63', skyBottom: '#71415f',
    sun: '#ff9d6b', sunGlow: '#7a3f6a', cloud: '#5b4a82', cloudShade: '#322a5c', ambient: '#241a48', haze: '#6a3a64', star: '#dfe6ff',
    nightAmount: 0.82, starOpacity: 0.55, sunOpacity: 0.1, moonOpacity: 0.5, hazeOpacity: 0.4,
  },
  // ── Sunrise ────────────────────────────────────────────────────────────────
  {
    at: 6.2, skyTop: '#3f5fa6', skyUpper: '#6f86c4', skyMid: '#d98a86', skyLower: '#ffae7a', skyBottom: '#ffd6a0',
    sun: '#ff8e5a', sunGlow: '#ffb070', cloud: '#ffd9c4', cloudShade: '#c98f8a', ambient: '#ffb185', haze: '#ffce9c', star: '#dfe6ff',
    nightAmount: 0.32, starOpacity: 0.1, sunOpacity: 0.75, moonOpacity: 0.12, hazeOpacity: 0.55,
  },
  // ── Morning (soft blue, warm yellow horizon) ────────────────────────────────
  {
    at: 8.5, skyTop: '#4ba6e6', skyUpper: '#74c0ef', skyMid: '#a6dcf5', skyLower: '#d8f0f4', skyBottom: '#fdf3cf',
    sun: '#ffd86a', sunGlow: '#fff0b4', cloud: '#ffffff', cloudShade: '#cfe2ef', ambient: '#bfe6ff', haze: '#eaf6ff', star: '#ffffff',
    nightAmount: 0, starOpacity: 0, sunOpacity: 1, moonOpacity: 0, hazeOpacity: 0.32,
  },
  // ── Noon (vibrant blue, strong sun) ─────────────────────────────────────────
  {
    at: 12.5, skyTop: '#1f8fe0', skyUpper: '#46a7ec', skyMid: '#7cc4f4', skyLower: '#b6e2fb', skyBottom: '#e6f7ff',
    sun: '#fff6c2', sunGlow: '#fffae6', cloud: '#ffffff', cloudShade: '#d4e8f5', ambient: '#cdeeff', haze: '#f2fbff', star: '#ffffff',
    nightAmount: 0, starOpacity: 0, sunOpacity: 1, moonOpacity: 0, hazeOpacity: 0.22,
  },
  // ── Afternoon (warming toward gold) ─────────────────────────────────────────
  {
    at: 15.5, skyTop: '#2f97e2', skyUpper: '#5fb0ea', skyMid: '#98d0f2', skyLower: '#dceede', skyBottom: '#ffeec2',
    sun: '#ffd277', sunGlow: '#ffe9a8', cloud: '#fffaf0', cloudShade: '#d8e6e0', ambient: '#d8eeff', haze: '#fff3d8', star: '#ffffff',
    nightAmount: 0, starOpacity: 0, sunOpacity: 1, moonOpacity: 0, hazeOpacity: 0.3,
  },
  // ── Sunset (orange / pink / purple) ─────────────────────────────────────────
  {
    at: 17.8, skyTop: '#4a3b86', skyUpper: '#8a4f97', skyMid: '#e0668a', skyLower: '#ff8e6b', skyBottom: '#ffc178',
    sun: '#ff5e57', sunGlow: '#ff9e6e', cloud: '#ffb59e', cloudShade: '#a05f86', ambient: '#ff8e7a', haze: '#ffb27e', star: '#ffe7d8',
    nightAmount: 0.28, starOpacity: 0.06, sunOpacity: 0.9, moonOpacity: 0.12, hazeOpacity: 0.6,
  },
  // ── Golden hour ──────────────────────────────────────────────────────────────
  {
    at: 18.9, skyTop: '#2a2a66', skyUpper: '#5a3a86', skyMid: '#9a4f8a', skyLower: '#d96e72', skyBottom: '#ffa06a',
    sun: '#ff6a3e', sunGlow: '#ff8a5a', cloud: '#b27088', cloudShade: '#5a3a6e', ambient: '#b85f7a', haze: '#d97a6e', star: '#ffe0d0',
    nightAmount: 0.5, starOpacity: 0.28, sunOpacity: 0.55, moonOpacity: 0.4, hazeOpacity: 0.5,
  },
  // ── Twilight (deep blue → purple) ────────────────────────────────────────────
  {
    at: 19.8, skyTop: '#121845', skyUpper: '#241e54', skyMid: '#3c2a68', skyLower: '#5a3576', skyBottom: '#7a4a7e',
    sun: '#d96a4e', sunGlow: '#5a3a6e', cloud: '#4a3a76', cloudShade: '#2a2358', ambient: '#2a2358', haze: '#46306a', star: '#e7ecff',
    nightAmount: 0.82, starOpacity: 0.62, sunOpacity: 0.12, moonOpacity: 0.72, hazeOpacity: 0.4,
  },
  // ── Night again ──────────────────────────────────────────────────────────────
  {
    at: 21, skyTop: '#070b1f', skyUpper: '#0c1230', skyMid: '#131a3f', skyLower: '#1b2550', skyBottom: '#243066',
    sun: '#cdd6ff', sunGlow: '#39406f', cloud: '#37427c', cloudShade: '#222c58', ambient: '#0a1030', haze: '#1c2658', star: '#dfe6ff',
    nightAmount: 1, starOpacity: 1, sunOpacity: 0, moonOpacity: 1, hazeOpacity: 0.18,
  },
  // mirror of 0 so 21 → 24 interpolates smoothly back into deep night
  {
    at: 24, skyTop: '#070b1f', skyUpper: '#0c1230', skyMid: '#131a3f', skyLower: '#1b2550', skyBottom: '#243066',
    sun: '#cdd6ff', sunGlow: '#39406f', cloud: '#37427c', cloudShade: '#222c58', ambient: '#0a1030', haze: '#1c2658', star: '#dfe6ff',
    nightAmount: 1, starOpacity: 1, sunOpacity: 0, moonOpacity: 1, hazeOpacity: 0.18,
  },
]

const HEX = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i
function toRgb(hex: string): [number, number, number] {
  const m = HEX.exec(hex.trim())
  if (!m) return [0, 0, 0]
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]
}
function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = toRgb(a)
  const [br, bg, bb] = toRgb(b)
  const r = Math.round(ar + (br - ar) * t)
  const g = Math.round(ag + (bg - ag) * t)
  const bl = Math.round(ab + (bb - ab) * t)
  return `#${[r, g, bl].map((n) => n.toString(16).padStart(2, '0')).join('')}`
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** ease the blend slightly so transitions feel organic rather than linear */
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

const PALETTE_KEYS: (keyof SkyPalette)[] = [
  'skyTop', 'skyUpper', 'skyMid', 'skyLower', 'skyBottom', 'sun', 'sunGlow', 'cloud', 'cloudShade', 'ambient', 'haze', 'star',
]
const SCALAR_KEYS: (keyof SkyScalars)[] = ['nightAmount', 'starOpacity', 'sunOpacity', 'moonOpacity', 'hazeOpacity']

/** Interpolated palette for any continuous hour (0–24). */
export function getSkyColors(hour: number): SkyColors {
  const h = ((hour % 24) + 24) % 24
  let a = ANCHORS[0]
  let b = ANCHORS[ANCHORS.length - 1]
  for (let i = 0; i < ANCHORS.length - 1; i++) {
    if (h >= ANCHORS[i].at && h < ANCHORS[i + 1].at) {
      a = ANCHORS[i]
      b = ANCHORS[i + 1]
      break
    }
  }
  const span = b.at - a.at || 1
  const t = easeInOut(Math.min(1, Math.max(0, (h - a.at) / span)))

  const out = {} as SkyColors
  for (const k of PALETTE_KEYS) out[k] = mixHex(a[k], b[k], t)
  for (const k of SCALAR_KEYS) (out[k] as number) = lerp(a[k], b[k], t)
  return out
}

/** Build the CSS gradient string for the sky from a palette. */
export function skyGradient(c: SkyColors): string {
  return `linear-gradient(180deg, ${c.skyTop} 0%, ${c.skyUpper} 26%, ${c.skyMid} 50%, ${c.skyLower} 74%, ${c.skyBottom} 100%)`
}

/** Reactive wrapper used by HeavenBackground. */
export function useSkyColors(hour: Ref<number>) {
  const colors = computed<SkyColors>(() => getSkyColors(hour.value))
  const gradient = computed<string>(() => skyGradient(colors.value))
  return { colors, gradient }
}
