/**
 * Manila Railway Adventure — single-screen serpentine world.
 *
 * The whole line fits one viewport (no scrolling, Tertiary-style): four
 * stacked terrain shelves — Historic Manila at the bottom, then Metro,
 * Nature, and Future Philippines on top — with the track snaking left→right,
 * U-turning at the edges, 5 stations per shelf. 1 unit = 1 CSS pixel; the
 * world rebuilds to the stage size. Pure geometry, seeded → stable.
 */
import { mulberry32 } from '../../shared/utils/rng.js'
import { clamp } from '../../shared/utils/colors.js'
import { RAIL_CHAPTERS } from './railway.js'

export const RAILWAY_SEED = 20260613

function bez(p0, p1, p2, p3, t) {
  const u = 1 - t
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
}

export function buildRailway(stageW, stageH, seed = RAILWAY_SEED) {
  const rng = mulberry32(seed)
  const W = Math.round(clamp(stageW, 360, 2600))
  const H = Math.round(clamp(stageH, 420, 1500))
  const topPad = H * 0.09
  const botPad = H * 0.04
  const rowH = (H - topPad - botPad) / 4
  const marginX = clamp(W * 0.085, 70, 170)
  // turnK is now computed per U-turn (see below) — removed global constant

  // chapter ci sits on shelf 3-ci (historic bottom → future top); even
  // chapters run left→right, odd ones run back right→left
  const rowTopOf = (ci) => topPad + (3 - ci) * rowH
  // the rail rests ON each shelf's ground line (street level, never elevated)
  const trackYOf = (ci) => rowTopOf(ci) + rowH * 0.86 - 8

  // ── stations ──
  const stations = []
  let gi = 0
  RAIL_CHAPTERS.forEach((chapter, ci) => {
    const span = W - 2 * marginX
    chapter.stations.forEach((st, ti) => {
      const f = (ti + 0.5) / 5 + (rng() - 0.5) * 0.05
      const x = ci % 2 === 0 ? marginX + f * span : W - marginX - f * span
      const y = trackYOf(ci)
      stations.push({ stationId: st.id, x: Math.round(x), y: Math.round(y), chapterIdx: ci, globalIndex: gi, terminal: ti === 4 })
      gi++
    })
  })

  // ── track points: lead-in then all 20 stations in order ──
  // No U-turn edge anchors — chapters connect directly (S5→S6, S10→S11,
  // S15→S16) via straight lines. The shelf transitions are short diagonals.
  const pts = [{ x: -36, y: trackYOf(0), st: -1 }]
  RAIL_CHAPTERS.forEach((_, ci) => {
    for (let t = 0; t < 5; t++) {
      const s = stations[ci * 5 + t]
      pts.push({ x: s.x, y: s.y, st: ci * 5 + t })
    }
  })

  let trackD = `M ${pts[0].x} ${pts[0].y}`
  const samples = [{ x: pts[0].x, y: pts[0].y, len: 0 }]
  const ptLens = [0]
  let len = 0
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    trackD += ` L ${b.x} ${b.y}`
    const prev = samples[samples.length - 1]
    len += Math.hypot(b.x - prev.x, b.y - prev.y)
    samples.push({ x: b.x, y: b.y, len })
    ptLens.push(len)
  }
  const totalLen = len
  const stationLens = stations.map((s) => ptLens[pts.findIndex((p) => p.st === s.globalIndex)])

  const pointAt = (l) => {
    const L = Math.max(0, Math.min(l, totalLen))
    let lo = 0
    let hi = samples.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (samples[mid].len < L) lo = mid
      else hi = mid
    }
    const a = samples[lo]
    const b = samples[hi]
    const k = (L - a.len) / (b.len - a.len || 1)
    return {
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
    }
  }

  // ── shelves (chapter bands): full-width horizontal strips ──
  const bands = RAIL_CHAPTERS.map((ch, ci) => ({
    chapterIdx: ci,
    theme: ch.theme,
    name: ch.name,
    dir: ci % 2 === 0 ? 1 : -1,
    y0: Math.round(rowTopOf(ci)),
    y1: Math.round(rowTopOf(ci) + rowH),
    groundY: Math.round(rowTopOf(ci) + rowH * 0.86),
    trackY: Math.round(trackYOf(ci)),
    rowH: Math.round(rowH),
  }))

  // the line runs at street level everywhere — no viaduct piers
  const pillars = []

  // river crossing in the nature shelf, between stations 13 and 14
  const riverX = Math.round((stations[12].x + stations[13].x) / 2)
  // the nature → future U-turn hides inside a tunnel (right edge)
  const tunnel = { x: Math.round(W - marginX * 0.42), y0: Math.round(trackYOf(3)), y1: Math.round(trackYOf(2)), r: Math.round(marginX * 0.85) }

  return { W, H, rowH, marginX, stations, trackD, samples, stationLens, totalLen, pointAt, bands, riverX, tunnel, pillars, seed }
}
