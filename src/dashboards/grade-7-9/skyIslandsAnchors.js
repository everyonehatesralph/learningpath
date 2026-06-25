/**
 * skyIslandsAnchors — placement + sizing config for the Grade 7-9 "Floating
 * Islands" journey. Structured like atmosphereAnchors5.js: everything that sits
 * on the blue sky is positioned with PERCENTAGES (0–100) of the container, and
 * every SIZE is editable here, so you can reposition or resize freely without
 * touching the component.
 *
 * Journey order: island 01 → 02..05 → island 06 → 07..10 → island 11 →
 * 12..15 → island 16 → 17..20 → island 21.
 */

import float1 from '../../assets/images/float1.webp' // cherry blossom
import float2 from '../../assets/images/float2.webp' // fortress / ruins
import float3 from '../../assets/images/float3.webp' // tree house
import float4 from '../../assets/images/float4.webp' // desert / barren
import float5 from '../../assets/images/float5.webp' // mushroom house

// ── Floating-island milestones ───────────────────────────────────────────────
// x/y = % CENTRE of the island. `w` = island WIDTH as % of container width
// (height scales automatically). ⮕ EDIT `w` to resize an individual island,
// or bump ISLAND_SCALE below to resize them all at once.
export const ISLANDS = [
  { key: 'i1', src: float1, x: 17,   y: 78,   w: 27 },   // 01 — bottom-left   (cherry blossom)
  { key: 'i2', src: float2, x: 32,   y: 14,   w: 28 },   // 06 — top-left      (fortress)
  { key: 'i3', src: float3, x: 54,   y: 42,   w: 30 }, // 11 — centre        (tree house)
  { key: 'i4', src: float4, x: 89,   y: 42,   w: 30 },   // 16 — right         (desert)
  { key: 'i5', src: float5, x: 50,   y: 83,   w: 23 },   // 21 — bottom-centre (mushroom)
]
// Global multiplier applied to every island's width (1 = use each `w` as-is;
// e.g. 1.2 = 20% bigger islands across the board).
export const ISLAND_SCALE = 1
// key → journey sequence number (the milestone slots 01/06/11/16/21)
export const STAGES = { i1: 1, i2: 6, i3: 11, i4: 16, i5: 21 }

// ── Numbered checkpoint nodes (white circles) between the islands ─────────────
// x/y = % CENTRE of the circle.
export const NODES = [
  { n: 2,  x: 9,    y: 65 },   { n: 3,  x: 6.2,  y: 46 }, { n: 4,  x: 10.8, y: 29 },   { n: 5,  x: 21,   y: 21 },
  { n: 7,  x: 34.5, y: 31.5 }, { n: 8,  x: 28, y: 49 },   { n: 9,  x: 33, y: 66.5 }, { n: 10, x: 44.5, y: 60 },
  { n: 12, x: 62,   y: 30 },   { n: 13, x: 68,   y: 15 },   { n: 14, x: 77.5, y: 10 },   { n: 15, x: 87,   y: 20.5 },
  { n: 17, x: 89,   y: 65 },   { n: 18, x: 86,   y: 82 },   { n: 19, x: 76.5, y: 89 },  { n: 20, x: 65.5, y: 88 }
]
export const NODE_SIZE = 6       // circle diameter as % of container width (cqw)
export const NODE_COLOR = '#7a6450' // number colour (matches the Grade 4-6 nodes)

// Warm the island art at module load so the svg are decoded before the hero paints.
if (typeof window !== 'undefined') {
  for (const src of [float1, float2, float3, float4, float5]) {
    const im = new Image()
    im.decoding = 'async'
    im.src = src
  }
}
