/**
 * Mount Apo Expedition — responsive world generator.
 *
 * Same philosophy as the Grade 4-6 map: 1 world unit = 1 CSS pixel, so tap
 * targets and landmark art keep a constant physical size on every device.
 * A phone simply gets a taller world and scrolls more. Everything is seeded,
 * so the mountain is identical on every visit and across rebuilds.
 *
 * Pure geometry — no DOM, no Vue. Renderers consume the returned world.
 */
import { mulberry32 } from '../../shared/utils/rng.js'
import { clamp } from '../../shared/utils/colors.js'

export const WORLD_SEED = 20260611

/** Cubic Bézier point at t for P0..P3 (component-wise). */
function bez(p0, p1, p2, p3, t) {
  const u = 1 - t
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
}

/**
 * buildWorld(width, chapters, seed?) →
 * {
 *   W, H, stepY,
 *   nodes:    [{ taskId, type, x, y, chapterIdx, globalIndex }]  base → summit
 *   trailD:   svg path through all nodes (S-curve switchbacks)
 *   samples:  [{ x, y, len }] dense points along the trail (FX + prop spacing)
 *   nodeLens: arc length at each node (done-overlay + climber travel)
 *   totalLen: full trail arc length
 *   bands:    [{ chapterIdx, biome, name, yTop, yBottom }]  chapter biome zones
 *   gateways: [{ x, y, chapterIdx, name }]  arches between chapters
 *   props:    [{ kind, x, y, s, flip, band }] scenery kept off the trail
 *   fireflies:[{ x, y, d }] night-magic motes (forest bands only)
 * }
 */
export function buildWorld(width, chapters, seed = WORLD_SEED) {
  const rng = mulberry32(seed)
  const W = Math.round(clamp(width, 320, 1600))
  const stepY = clamp(W * 0.11, 120, 150)
  const topPad = 320
  const bottomPad = 240
  const xMin = 0.18
  const xMax = 0.82

  const totalTasks = chapters.reduce((a, c) => a + c.tasks.length, 0)
  const gapCount = chapters.length - 1
  // chapter gaps are 1.5·stepY node-to-node (0.5·stepY extra over a normal step)
  const totalRise = stepY * (totalTasks - 1) + 0.5 * stepY * gapCount
  const H = Math.round(topPad + totalRise + bottomPad)

  // ── landmarks: serpentine x, fixed vertical rhythm bottom → top ──
  const nodes = []
  const gateways = []
  let y = H - bottomPad
  let g = 0
  const yBase = H - bottomPad
  const yPeak = topPad
  chapters.forEach((chapter, chapterIdx) => {
    chapter.tasks.forEach((task) => {
      // the serpentine tightens with altitude so the trail stays on the
      // narrowing mountain face (mountain-profile rendering)
      const alt = Math.min(1, Math.max(0, (yBase - y) / (yBase - yPeak)))
      const amp = 0.32 - 0.25 * alt
      const sway = Math.sin(g * 1.15 + 0.6)
      const fx = 0.5 + sway * amp + (rng() - 0.5) * (0.04 + 0.06 * (1 - alt))
      nodes.push({
        taskId: task.id,
        type: task.type,
        x: Math.round(clamp(fx, xMin, xMax) * W),
        y: Math.round(y),
        chapterIdx,
        globalIndex: g,
      })
      g++
      y -= stepY
    })
    if (chapterIdx < chapters.length - 1) {
      // the loop above already stepped one stepY past the finish node; the
      // gateway sits mid-gap and the next chapter starts 0.5·stepY further up
      gateways.push({
        x: Math.round(W * (0.4 + rng() * 0.2)),
        y: Math.round(y + stepY * 0.25),
        chapterIdx: chapterIdx + 1,
        name: chapters[chapterIdx + 1].name,
      })
      y -= 0.5 * stepY
    }
  })

  // ── trail: vertical-tangent S-curves between consecutive nodes ──
  let trailD = `M ${nodes[0].x} ${nodes[0].y}`
  const samples = [{ x: nodes[0].x, y: nodes[0].y, len: 0 }]
  const nodeLens = [0]
  let len = 0
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i]
    const b = nodes[i + 1]
    const dy = (a.y - b.y) * 0.5
    const c1 = { x: a.x, y: a.y - dy }
    const c2 = { x: b.x, y: b.y + dy }
    trailD += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`
    let prev = samples[samples.length - 1]
    for (let k = 1; k <= 14; k++) {
      const t = k / 14
      const p = { x: bez(a.x, c1.x, c2.x, b.x, t), y: bez(a.y, c1.y, c2.y, b.y, t) }
      len += Math.hypot(p.x - prev.x, p.y - prev.y)
      samples.push({ x: p.x, y: p.y, len })
      prev = p
    }
    nodeLens.push(len)
  }
  const totalLen = len

  // ── mountain profile: half-width of the body at each y (side view) ──
  // Wide rainforest base (bleeds past the screen) tapering to a rocky peak;
  // the sky shows on both sides. Always wide enough to contain the trail.
  const yBodyTop = Math.max(40, yPeak - 180)
  const profP1 = rng() * Math.PI * 2
  const profP2 = rng() * Math.PI * 2
  const trailDevNear = (yy) => {
    let dev = 0
    for (const n of nodes) {
      if (Math.abs(n.y - yy) < stepY * 1.7) dev = Math.max(dev, Math.abs(n.x - W / 2))
    }
    return dev
  }
  const profile = []
  for (let yy = H; ; yy -= 64) {
    const clampedY = Math.max(yy, yBodyTop)
    const t = Math.min(1, Math.max(0, (yBase + 60 - clampedY) / (yBase + 60 - yBodyTop)))
    let half = W * (0.62 - 0.48 * Math.pow(t, 0.9))
    half += Math.sin(clampedY * 0.013 + profP1) * W * 0.012 + Math.sin(clampedY * 0.031 + profP2) * W * 0.008
    half = Math.min(Math.max(half, trailDevNear(clampedY) + 74), W * 0.62)
    profile.push({ y: Math.round(clampedY), half: Math.round(half), t: Number(t.toFixed(3)) })
    if (yy <= yBodyTop) break
  }
  /** Interpolated body half-width at y (profile is sorted bottom → top). */
  const halfAt = (yy) => {
    if (yy >= profile[0].y) return profile[0].half
    for (let i = 0; i < profile.length - 1; i++) {
      const a = profile[i]
      const b = profile[i + 1]
      if (yy <= a.y && yy >= b.y) {
        const k = (a.y - yy) / (a.y - b.y || 1)
        return a.half + (b.half - a.half) * k
      }
    }
    return profile[profile.length - 1].half
  }

  // ── biome bands: boundaries midway through chapter gaps ──
  const bands = chapters.map((chapter, ci) => {
    const yBottom = ci === 0 ? H : gateways[ci - 1].y
    const yTop = ci === chapters.length - 1 ? 0 : gateways[ci].y
    return { chapterIdx: ci, biome: chapter.biome, name: chapter.name, yTop, yBottom }
  })

  // ── props: rejection-sampled scenery, kept clear of trail + landmarks ──
  const PROP_KINDS = {
    rainforest: ['tree', 'tree', 'fern', 'flower'],
    river: ['tree', 'fern', 'reed', 'flower'],
    highlands: ['boulder', 'boulder', 'pine', 'grass'],
    summit: ['rock', 'rock', 'vent', 'grass'],
  }
  const clearOfTrail = (x, yy, m) => {
    for (const s of samples) {
      const dx = s.x - x
      const dy2 = s.y - yy
      if (dx * dx + dy2 * dy2 < m * m) return false
    }
    return true
  }
  const clearOfNodes = (x, yy, m) => {
    for (const n of nodes) {
      const dx = n.x - x
      const dy2 = n.y - yy
      if (dx * dx + dy2 * dy2 < m * m) return false
    }
    return true
  }
  const props = []
  bands.forEach((band) => {
    const kinds = PROP_KINDS[band.biome] || PROP_KINDS.rainforest
    const area = W * (band.yBottom - band.yTop)
    const count = Math.round(area / 15000)
    for (let i = 0; i < count; i++) {
      // up to 24 placement attempts per prop, then skip (dense trail areas)
      for (let attempt = 0; attempt < 24; attempt++) {
        const yy = band.yTop + 24 + rng() * Math.max(1, band.yBottom - band.yTop - 48)
        if (yy > H - 60 || yy < 110) continue
        const span = Math.min(halfAt(yy) - 30, W / 2 + 24) // stay (just) on-screen
        if (span < 50) continue
        const x = W / 2 + (rng() * 2 - 1) * span
        if (!clearOfTrail(x, yy, 54) || !clearOfNodes(x, yy, 66)) continue
        props.push({
          kind: kinds[(rng() * kinds.length) | 0],
          x: Math.round(x),
          y: Math.round(yy),
          s: 0.85 + rng() * 0.9,
          flip: rng() < 0.5 ? -1 : 1,
          band: band.chapterIdx,
        })
        break
      }
    }
  })

  // ── fireflies: night-magic motes over the two forest chapters ──
  const fireflies = []
  const forestBands = bands.filter((b) => b.biome === 'rainforest' || b.biome === 'river')
  forestBands.forEach((band) => {
    for (let i = 0; i < 7; i++) {
      const y = Math.round(band.yTop + 40 + rng() * Math.max(1, band.yBottom - band.yTop - 80))
      fireflies.push({
        x: Math.round(W / 2 + (rng() * 2 - 1) * Math.max(50, halfAt(y) - 26)),
        y,
        d: 3 + rng() * 4, // animation duration seconds
      })
    }
  })

  return { W, H, stepY, nodes, trailD, samples, nodeLens, totalLen, bands, gateways, props, fireflies, profile, yBase, yPeak }
}
