/**
 * metroAnchors — placement for the Grade 10-12 "Living Line" railway, traced from
 * the reference mockup. TWO independent datasets, both in PERCENT (0–100):
 *
 *   NODES — the 20 station circles.   x = % across, y = % down.
 *   RAIL  — the black railway line itself, as an ordered list of waypoints. The
 *           train rides a smooth spline through these and pulls up at the nearest
 *           rail point to each station. The rail is SEPARATE from the nodes, so it
 *           weaves AROUND them (never through their middles) — edit it freely.
 *
 * Everything scales to the stage via the SVG viewBox; 1 unit here = 1% of the field.
 */
export const NODES = [
  { n: 1,  x: 2,  y: 19 }, { n: 2,  x: 16, y: 20 }, { n: 3,  x: 27, y: 35 },
  { n: 4,  x: 17, y: 54 }, { n: 5,  x: 12, y: 73 }, { n: 6,  x: 18, y: 89 },
  { n: 7,  x: 32, y: 89 }, { n: 8,  x: 42, y: 81 }, { n: 9,  x: 52, y: 65 },
  { n: 10, x: 52, y: 45 }, { n: 11, x: 46, y: 28 }, { n: 12, x: 55, y: 15 },
  { n: 13, x: 68, y: 12 }, { n: 14, x: 79, y: 20 }, { n: 15, x: 79, y: 40 },
  { n: 16, x: 70, y: 55 }, { n: 17, x: 70, y: 73 }, { n: 18, x: 78, y: 86 },
  { n: 19, x: 93, y: 89 }, { n: 20, x: 105, y: 80 },
]

// The railway line — ordered waypoints traced from the mockup. The first/last points
// run OFF-SCREEN (x < 0 and x > 100) so the rail spans edge-to-edge of the screen.
// A smooth spline runs through these; add/move points to reshape the rail.
export const RAIL = [
  { x: -14, y: 8  },
  { x: 2,   y: 6 },  { x: 11,  y: 6 },  { x: 19,  y: 8 },  { x: 26,  y: 16 },
  { x: 27,  y: 28 }, { x: 25,  y: 40 }, { x: 20,  y: 50 }, { x: 17,  y: 61 },
  { x: 21,  y: 71 }, { x: 28,  y: 76 }, { x: 39,  y: 72 }, { x: 47,  y: 65 },
  { x: 49,  y: 55 }, { x: 48,  y: 44 }, { x: 44,  y: 33 }, { x: 41,  y: 24 },
  { x: 42,  y: 15 }, { x: 48,  y: 9 },  { x: 58,  y: 7 },  { x: 69,  y: 7 },
  { x: 79,  y: 9 },  { x: 87,  y: 16 }, { x: 90,  y: 27 }, { x: 86,  y: 39 },
  { x: 81,  y: 48 }, { x: 76,  y: 56 }, { x: 73,  y: 65 }, { x: 76,  y: 74 },
  { x: 85,  y: 80 }, { x: 91,  y: 78 }, { x: 97,  y: 73 }, { x: 100, y: 70 },
  { x: 114, y: 64 },
]
