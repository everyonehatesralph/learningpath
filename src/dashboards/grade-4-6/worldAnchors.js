/**
 * worldAnchors — placement config for everything that sits ON TOP of the
 * static world-map image. All coordinates are PERCENTAGES (0–100) of the map
 * container, so milestones/nodes can be repositioned freely without ever
 * touching the background image. The background stays purely decorative.
 */

import primaryMap from '../../assets/images/primary.webp'
import primaryMapDark from '../../assets/images/primary_dark.webp'
import seedImg from '../../assets/images/seed.webp'
import sproutImg from '../../assets/images/sprout.webp'
import saplingImg from '../../assets/images/sapling.webp'
import floweringImg from '../../assets/images/flowering.webp'
import fruitingImg from '../../assets/images/fruiting.webp'

export const MAP_SRC = primaryMap // light-mode world (SVG rendered → webp)
export const MAP_SRC_DARK = primaryMapDark // dark-mode world

// Growth-stage milestones — full platform+plant illustrations placed on the trail.
// x/y are the % center of the platform; w is width as % of map width (height auto).
// `broken: true` skips rendering (source PNG is corrupt — re-export needed).
export const MILESTONES = [
  { key: 'seed',      src: seedImg,      x: 10.8, y: 17.3, w: 12.5 },
  { key: 'sprout',    src: sproutImg,    x: 23, y: 66,   w: 13.5 },
  { key: 'sapling',   src: saplingImg,   x: 51,   y: 37,   w: 17.5 },
  { key: 'flowering', src: floweringImg, x: 69,   y: 71,   w: 24 },
  { key: 'fruiting',  src: fruitingImg,  x: 76,   y: 23,   w: 27 },
]

// Numbered checkpoint nodes (white circles) traced along the trail.
// Milestone slots (01/06/11/16/21) are intentionally skipped.
export const NODES = [
  { n: 2,  x: 8.5,  y: 34.5 }, { n: 3,  x: 7.4,  y: 52 }, { n: 4,  x: 8.5,  y: 70 }, { n: 5,  x: 17,   y: 80 },
  { n: 7,  x: 27.2, y: 48.5 }, { n: 8,  x: 33,   y: 32.5 }, { n: 9,  x: 41,   y: 21.5 }, { n: 10, x: 50,   y: 20 },
  { n: 12, x: 47.3,   y: 58 },   { n: 13, x: 43,   y: 74 }, { n: 14, x: 47.5, y: 89 }, { n: 15, x: 57.5, y: 86 },
  { n: 17, x: 82,   y: 73 },   { n: 18, x: 90.5, y: 65 }, { n: 19, x: 94,   y: 49.7 }, { n: 20, x: 88,   y: 35.5 },
]

// Warm the world-map art at app start (this module loads with the default
// Grade 4-6 view) so the webp are fetched + decoded BEFORE the map paints —
// removes the "loading" gap when the background and plants appear.
if (typeof window !== 'undefined') {
  for (const src of [primaryMapDark, primaryMap, seedImg, sproutImg, saplingImg, floweringImg, fruitingImg]) {
    const im = new Image()
    im.decoding = 'async'
    im.src = src
  }
}
