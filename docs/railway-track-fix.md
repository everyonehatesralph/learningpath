# Railway Track Fix — Grade 10-12 "The Living Line"

## ⚠️ IMPORTANT: This is NOT the Optional Design 2 railway!

- **Grade 10-12** uses `src/components/optional/MetroMap.vue` with data from `src/data/metroAnchors.js`
- **Optional Design 2** uses `src/components/railway/RailwayDashboard.vue` — a COMPLETELY DIFFERENT component

The routing is in `src/App.vue`:
- Line 77-78: `grade-10-12` → `<MetroMap />`
- Line 72-73: `optional-design-2` → `<RailwayDashboard />`

---

## Files Involved

| File | Purpose |
|------|---------|
| `src/components/optional/MetroMap.vue` | The actual Grade 10-12 dashboard component |
| `src/data/metroAnchors.js` | Station positions (NODES) + rail waypoints (RAIL) |
| `src/assets/images/train.svg` | The train sprite |

---

## How It Currently Works

### Station Positions (`NODES` in metroAnchors.js)
20 stations placed at specific x,y percentages (0-100 scale). They are NOT on horizontal shelves — they wind across the screen:

```
Station 01: x=2,  y=19   (top-left)
Station 02: x=16, y=20   
Station 03: x=27, y=35   (going down)
Station 04: x=17, y=54   (going left + down)
Station 05: x=12, y=73   (still going down)
Station 06: x=18, y=89   (bottom)
...and so on, winding through the screen
```

### Rail Line (`RAIL` in metroAnchors.js)
34 waypoints that define the track path. A Catmull-Rom spline is generated through these points (converted to cubic Bezier `C` commands in the SVG). The rail weaves AROUND the stations.

This is in `MetroMap.vue` lines 94-108:
```js
// Catmull-Rom → cubic bezier conversion
const t = 1 / 6
out.push({
  c1x: p1.x + (p2.x - p0.x) * t,  // control point 1
  c1y: p1.y + (p2.y - p0.y) * t,
  c2x: p2.x - (p3.x - p1.x) * t,  // control point 2
  c2y: p2.y - (p3.y - p1.y) * t,
  ex: p2.x, ey: p2.y,
})
```

### Train Tilt/Flip (`MetroMap.vue` lines 186-197)
The train angle is calculated from the rail tangent, then:
```js
// Line 192-196: THIS IS THE FLIP LOGIC
let ang = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI
if (ang > 90) ang -= 180; else if (ang < -90) ang += 180  // ← FLIPS the train
ang = clamp(ang, -TILT_MAX, TILT_MAX)  // TILT_MAX = 40
curAng = calm.value ? ang : curAng + (ang - curAng) * 0.16
el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${curAng})`)
```

When the rail goes right-to-left (angle > 90°), `ang -= 180` flips the train. This is what causes the flip at station 3 (where the rail starts going downward-left).

---

## The Two Issues

### Issue 1: Train flips at station 3
At station 3, the rail path starts heading down-left. The angle crosses 90°, triggering the flip logic on line 193. The train appears to flip/mirror.

**Fix in `MetroMap.vue` line 192-196:**
```js
// BEFORE (flips):
let ang = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI
if (ang > 90) ang -= 180; else if (ang < -90) ang += 180
ang = clamp(ang, -TILT_MAX, TILT_MAX)
curAng = calm.value ? ang : curAng + (ang - curAng) * 0.16
el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${curAng})`)

// AFTER (never flips — train always faces right, stays level):
const p = pathEl.getPointAtLength(dd)
el.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`)
```

Or if you want the train to tilt slightly with the slope but NEVER flip:
```js
let ang = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI
// Don't flip — just clamp to a narrow range. Force to 0 on left-going segments.
if (Math.abs(ang) > 90) ang = 0
ang = clamp(ang, -20, 20)
curAng = calm.value ? ang : curAng + (ang - curAng) * 0.16
el.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${curAng.toFixed(2)})`)
```

### Issue 2: Track is curvy/loopy instead of straight
The RAIL waypoints in `metroAnchors.js` define a winding path. The Catmull-Rom spline makes it smooth but curvy.

**To make the track straight lines** instead of curves, change `MetroMap.vue` line 107-108:
```js
// BEFORE (smooth Catmull-Rom spline — curvy):
let fullD = `M ${railPts[0].x} ${railPts[0].y}`
for (const s of segs) fullD += ` C ${s.c1x} ${s.c1y}, ${s.c2x} ${s.c2y}, ${s.ex} ${s.ey}`

// AFTER (straight lines between waypoints):
let fullD = `M ${railPts[0].x} ${railPts[0].y}`
for (let i = 1; i < railPts.length; i++) fullD += ` L ${railPts[i].x} ${railPts[i].y}`
```

BUT this alone won't help much — the RAIL waypoints themselves trace a winding path. To make the track look like clean horizontal lines, you'd also need to redesign the RAIL waypoints in `metroAnchors.js` to follow a simpler path (like zigzag horizontal shelves).

---

## Summary

| What | Where | The Fix |
|------|-------|---------|
| Train flips at station 3 | `MetroMap.vue` line 193 | Remove or disable the `if (ang > 90) ang -= 180` flip logic |
| Track looks curvy | `MetroMap.vue` line 108 + `metroAnchors.js` RAIL array | Replace `C` (curve) with `L` (line) commands AND/OR redesign the RAIL waypoints |
| Station positions scattered | `metroAnchors.js` NODES array | If you want stations on horizontal shelves, change the NODES x,y values |
