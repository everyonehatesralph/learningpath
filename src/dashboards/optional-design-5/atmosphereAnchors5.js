/**
 * atmosphereAnchors5 — FROZEN SNAPSHOT of the atmosphere placement config,
 * captured for "Optional Design 5". This is an exact, independent copy of
 * atmosphereAnchors.js taken before Optional Design 2 is redesigned, so OD5
 * keeps the original atmosphere look no matter how OD2 changes later.
 * (Placement uses PERCENTAGES of the container, like worldAnchors.js.)
 */

import earthImg from '../../assets/images/earth2.webp'
import rocketImg from '../../assets/images/rocket.webp'

export const EARTH_SRC = earthImg
export const ROCKET_SRC = rocketImg // the traveller (same asset as the Tertiary path)

// ── Concentric bands (low altitude → space) ──────────────────────────────────
export const BANDS = [
  { color: '#4a8fe0', at: 21 }, // troposphere (lightest, low altitude)
  { color: '#2f6fd0', at: 38 }, // stratosphere
  { color: '#1f56c4', at: 58 }, // mesosphere
  { color: '#173f9e', at: 79 }, // thermosphere
  { color: '#0e2152', at: 103 }, // exosphere (darkest band)
]

// Colour the sky fades into beyond the last band (the near-black space corner).
export const SPACE_COLOR = '#0c1421'

// ── Labels — one per band, pinned to the bottom edge ─────────────────────────
export const LABELS = [
  { text: 'Troposphere',  x: 15 },
  { text: 'Stratosphere', x: 31 },
  { text: 'Mesosphere',   x: 50 },
  { text: 'Thermosphere', x: 71 },
  { text: 'Exosphere',    x: 91 },
]
export const LABEL_BOTTOM = 14 // px above the bottom edge
export const LABEL_COLOR = '#7aa8e8'

// ── Earth — only the upper-right quadrant is shown, centre pinned to the
// bottom-left corner. Edit `size` to scale the globe. ────────────────────────
export const EARTH = { size: 38 } // globe width as % of container width

export const GLOBE_CENTER = { x: 0.5, y: 0.4992 }
export const GLOBE_RADIUS = 0.27

// ── Numbered checkpoint nodes (white circles) traced along the bands ──────────
export const NODES = [
  { n: 1,  x: 13.6, y: 87.4 }, { n: 2,  x: 7.2,  y: 72.2 }, { n: 3,  x: 9.7, y: 54.9 },
  { n: 4,  x: 21.4, y: 62.5 }, { n: 5,  x: 30.0, y: 78.6 }, { n: 6,  x: 41.7, y: 86.0 },
  { n: 7,  x: 47.5, y: 68.6 }, { n: 8,  x: 41.1, y: 50.4 }, { n: 9,  x: 31.3, y: 36.7 },
  { n: 10, x: 29.5, y: 19.2 }, { n: 11, x: 41.0, y: 11.4 }, { n: 12, x: 53.5, y: 22.4 },
  { n: 13, x: 58.8, y: 41.9 }, { n: 14, x: 64.3, y: 60.4 }, { n: 15, x: 73.5, y: 75.5 },
  { n: 16, x: 84.5, y: 82.5 }, { n: 17, x: 91.3, y: 66.0 }, { n: 18, x: 85.7, y: 48.9 },
  { n: 19, x: 81.5, y: 29.5 }, { n: 20, x: 86.7, y: 15.3 },
]
export const NODE_SIZE = 6        // circle diameter as % of container width (cqw)
export const NODE_COLOR = '#14366e' // number colour

// Warm the earth + rocket art when this module loads (the OD5 view) so they're
// fetched + decoded before the hero paints — no "loading" gap.
if (typeof window !== 'undefined') {
  for (const src of [earthImg, rocketImg]) {
    const im = new Image()
    im.decoding = 'async'
    im.src = src
  }
}
