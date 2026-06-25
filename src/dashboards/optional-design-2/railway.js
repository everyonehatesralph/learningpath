/**
 * The Manila Railway Adventure — pure data for the Optional Design 3 dashboard.
 * 4 chapters × 5 stations = 20 stops. Add/edit here and the world regenerates.
 * Station order is canonical; the 5th station of each chapter is its terminal.
 */
import { XP_THRESHOLDS, levelForXp } from '../optional-design-4/expedition.js'

export const RAIL_CHAPTERS = [
  {
    id: 'historic',
    name: 'Historic Manila',
    tagline: 'Cobblestones & church bells',
    theme: 'historic',
    stations: [
      { id: 'historic-1', name: 'Intramuros Gate',    xp: 20 },
      { id: 'historic-2', name: 'Fort Santiago',      xp: 30 },
      { id: 'historic-3', name: 'Plaza Roma',         xp: 30 },
      { id: 'historic-4', name: 'Binondo Bridge',     xp: 40 },
      { id: 'historic-5', name: 'Tutuban Terminal',   xp: 60 },
    ],
  },
  {
    id: 'metro',
    name: 'Modern Metro Manila',
    tagline: 'Skylines & city lights',
    theme: 'metro',
    stations: [
      { id: 'metro-1', name: 'Guadalupe Crossing',    xp: 20 },
      { id: 'metro-2', name: 'Ortigas Skyline',       xp: 30 },
      { id: 'metro-3', name: 'Ayala Towers',          xp: 30 },
      { id: 'metro-4', name: 'BGC High Street',       xp: 40 },
      { id: 'metro-5', name: 'Makati Grand Terminal', xp: 60 },
    ],
  },
  {
    id: 'nature',
    name: 'Natural Wonders',
    tagline: 'Falls, hills & islands',
    theme: 'nature',
    stations: [
      { id: 'nature-1', name: 'Laguna Falls',         xp: 20 },
      { id: 'nature-2', name: 'Banaue Terraces',      xp: 30 },
      { id: 'nature-3', name: 'Chocolate Hills',      xp: 30 },
      { id: 'nature-4', name: 'Palawan River',        xp: 40 },
      { id: 'nature-5', name: 'El Nido Terminal',     xp: 60 },
    ],
  },
  {
    id: 'future',
    name: 'Future Philippines',
    tagline: 'Neon rails & smart cities',
    theme: 'future',
    stations: [
      { id: 'future-1', name: 'Solar District',       xp: 20 },
      { id: 'future-2', name: 'Hyperloop Plaza',      xp: 30 },
      { id: 'future-3', name: 'Sky Gardens',          xp: 30 },
      { id: 'future-4', name: 'Quantum Junction',     xp: 40 },
      { id: 'future-5', name: 'New Manila Terminal',  xp: 60 },
    ],
  },
]

export const ALL_STATIONS = RAIL_CHAPTERS.flatMap((c) => c.stations)

export const STATION_INDEX = new Map()
let gi = 0
RAIL_CHAPTERS.forEach((chapter, chapterIdx) => {
  chapter.stations.forEach((station, indexInChapter) => {
    STATION_INDEX.set(station.id, { station, chapter, chapterIdx, indexInChapter, globalIndex: gi++ })
  })
})

export const RAIL_TOTAL_XP = ALL_STATIONS.reduce((a, s) => a + s.xp, 0) // 720

// shared level curve (same generic helpers as the expedition)
export { XP_THRESHOLDS, levelForXp }

/** Railway badges — check(snap) runs after each arrival, unearned only. */
export const RAIL_BADGES = [
  { id: 'first-departure', name: 'First Departure',  icon: '🚂', hint: 'Complete your first station',          check: (s) => s.completedCount >= 1 },
  { id: 'historic-done',   name: 'Heritage Line',    icon: '🏛️', hint: 'Finish Historic Manila',               check: (s) => s.chapterDone('historic') },
  { id: 'metro-done',      name: 'Metro Master',     icon: '🌆', hint: 'Finish Modern Metro Manila',           check: (s) => s.chapterDone('metro') },
  { id: 'nature-done',     name: 'Wonder Seeker',    icon: '🏞️', hint: 'Finish the Natural Wonders',           check: (s) => s.chapterDone('nature') },
  { id: 'future-done',     name: 'Tomorrow Rider',   icon: '🚄', hint: 'Finish Future Philippines',            check: (s) => s.chapterDone('future') },
  { id: 'grand-conductor', name: 'Grand Conductor',  icon: '🏆', hint: 'Complete the whole railway',           check: (s) => s.completedCount >= ALL_STATIONS.length },
  { id: 'halfway-line',    name: 'Halfway Home',     icon: '🛤️', hint: 'Complete 10 stations',                 check: (s) => s.completedCount >= 10 },
  { id: 'streak-3',        name: '3-Day Commuter',   icon: '🔥', hint: 'Keep a 3-day streak',                  check: (s) => s.streak >= 3 },
  { id: 'streak-7',        name: 'Weekly Pass',      icon: '🎫', hint: 'Keep a 7-day streak',                  check: (s) => s.streak >= 7 },
  { id: 'night-rider',     name: 'Night Rider',      icon: '🌙', hint: 'Ride under the night sky',             check: (s) => s.nightAmount > 0.6 },
  { id: 'dawn-express',    name: 'Dawn Express',     icon: '🌅', hint: 'Ride at dawn (5–8 sky time)',          check: (s) => s.skyHour >= 5 && s.skyHour < 8 },
  { id: 'level-5',         name: 'Star Engineer',    icon: '🎖️', hint: 'Reach level 5',                       check: (s) => s.level >= 5 },
]
