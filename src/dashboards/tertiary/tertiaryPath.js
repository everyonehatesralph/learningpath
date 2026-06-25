/**
 * tertiaryPath — placement for the Earth → Saturn journey overlaid on the
 * galaxy (Tertiary dashboard).
 *
 * Coordinates are PERCENTAGES (0–100) of the container — exactly like
 * worldAnchors.js — so any position can be hand-edited without touching the
 * component. Just change x/y below.
 *   • 06 = Mars, 11 = Jupiter  → rendered as planet images (see NODE_PLANETS)
 *   • 05 = blue marker, 10 = candy-red marker  → derived from the number
 */
import earthImg from '../../assets/images/earth.webp'
import moonImg from '../../assets/images/moon.webp'
import rocketImg from '../../assets/images/rocket.webp'
import marsImg from '../../assets/images/mars.webp'
import jupiterImg from '../../assets/images/jupiter.webp'
import saturnImg from '../../assets/images/saturn.webp'

export const EARTH_SRC = earthImg
export const MOON_SRC = moonImg
export const ROCKET_SRC = rocketImg
export const MARS_SRC = marsImg
export const JUPITER_SRC = jupiterImg
export const SATURN_SRC = saturnImg

// checkpoint number → planet image (06 = Mars, 11 = Jupiter)
export const NODE_PLANETS = { 6: marsImg, 11: jupiterImg }

// Earth (start) and Saturn (finish) — % of the container.
export const EARTH = { x: 13.2, y: 17.8 }
export const MOON = { x: 88.8, y: 59.5 } // Saturn (finish)

// Checkpoints along the trail — { n, x, y } as % of the container. Edit freely.
const RAW_NODES = [
  { n: 2,  x: 10.6, y: 36.7 },
  { n: 3,  x: 9.2, y: 53.7 },
  { n: 4,  x: 15.9, y: 66 },
  { n: 5,  x: 24.5, y: 53.6 }, // blue marker
  { n: 6,  x: 33.8, y: 39.0 }, // Mars
  { n: 7,  x: 43.5, y: 23.0 },
  { n: 8,  x: 53.0, y: 12.8 },
  { n: 9,  x: 62.8, y: 17.6 },
  { n: 10, x: 61.9, y: 33.2 }, // candy-red marker
  { n: 11, x: 56.3, y: 54.6 }, // Jupiter
  { n: 12, x: 52.8, y: 74.7 },
  { n: 13, x: 59.3, y: 87.1 },
  { n: 14, x: 68.3, y: 83.0 },
  { n: 15, x: 75.8, y: 73.3 },
]
export const PATH_NODES = RAW_NODES.map((nd) => ({ ...nd, label: String(nd.n).padStart(2, '0') }))

// Preload the planet art when this module loads (Tertiary opens) so the planets
// paint instantly — low priority, async decode.
if (typeof window !== 'undefined') {
  for (const src of [EARTH_SRC, ROCKET_SRC, MARS_SRC, JUPITER_SRC, SATURN_SRC]) {
    const im = new Image()
    im.decoding = 'async'
    im.fetchPriority = 'low'
    im.src = src
  }
}
