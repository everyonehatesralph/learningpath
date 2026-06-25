/**
 * Mount Apo Expedition — pure data for the Grade 7-9 dashboard.
 * Add/edit chapters here and the mountain regenerates to fit (the world
 * generator lays out whatever this file declares). Task order within a chapter
 * is canonical: start → cave → waterfall → camp → finish.
 *
 * Spec: docs/superpowers/specs/2026-06-11-grade7-9-mount-apo-expedition-design.md
 */

export const CHAPTERS = [
  {
    id: 'trailhead',
    name: 'Rainforest Trailhead',
    tagline: 'Where every expedition begins',
    biome: 'rainforest',
    tasks: [
      { id: 'trailhead-start',     type: 'start',     name: 'Trailhead Briefing',   xp: 20 },
      { id: 'trailhead-cave',      type: 'cave',      name: 'Bat Cave Discovery',   xp: 30 },
      { id: 'trailhead-waterfall', type: 'waterfall', name: 'Mossy Falls Practice', xp: 30 },
      { id: 'trailhead-camp',      type: 'camp',      name: 'First Camp Review',    xp: 40 },
      { id: 'trailhead-finish',    type: 'finish',    name: 'Trailhead Banner',     xp: 60 },
    ],
  },
  {
    id: 'river',
    name: 'River Crossing',
    tagline: 'Bridges, rapids and spray',
    biome: 'river',
    tasks: [
      { id: 'river-start',     type: 'start',     name: 'Riverside Briefing',     xp: 20 },
      { id: 'river-cave',      type: 'cave',      name: 'Echo Grotto',            xp: 30 },
      { id: 'river-waterfall', type: 'waterfall', name: 'Twin Falls Practice',    xp: 30 },
      { id: 'river-camp',      type: 'camp',      name: 'Riverbank Camp Review',  xp: 40 },
      { id: 'river-finish',    type: 'finish',    name: 'Crossing Banner',        xp: 60 },
    ],
  },
  {
    id: 'highlands',
    name: 'Boulder Highlands',
    tagline: 'Above the cloud line',
    biome: 'highlands',
    tasks: [
      { id: 'highlands-start',     type: 'start',     name: 'Highlands Briefing',  xp: 20 },
      { id: 'highlands-cave',      type: 'cave',      name: 'Crystal Hollow',      xp: 30 },
      { id: 'highlands-waterfall', type: 'waterfall', name: 'Mist Falls Practice', xp: 30 },
      { id: 'highlands-camp',      type: 'camp',      name: 'Cloud Camp Review',   xp: 40 },
      { id: 'highlands-finish',    type: 'finish',    name: 'Highlands Banner',    xp: 60 },
    ],
  },
  {
    id: 'summit',
    name: 'Summit Push',
    tagline: 'The crater rim awaits',
    biome: 'summit',
    tasks: [
      { id: 'summit-start',     type: 'start',     name: 'Final Ascent Briefing', xp: 20 },
      { id: 'summit-cave',      type: 'cave',      name: 'Steam Vent Cavern',     xp: 30 },
      { id: 'summit-waterfall', type: 'waterfall', name: 'Hot Springs Practice',  xp: 30 },
      { id: 'summit-camp',      type: 'camp',      name: 'High Camp Review',      xp: 40 },
      { id: 'summit-finish',    type: 'finish',    name: 'Summit Flag',           xp: 60 },
    ],
  },
]

/** Flat canonical task order, base → summit. */
export const ALL_TASKS = CHAPTERS.flatMap((ch) => ch.tasks)

export const TASK_EMOJI = { start: '🚩', cave: '🦇', waterfall: '💧', camp: '⛺', finish: '🏁' }

/** taskId → { task, chapter, chapterIdx, indexInChapter, globalIndex } */
export const TASK_INDEX = new Map()
let gi = 0
CHAPTERS.forEach((chapter, chapterIdx) => {
  chapter.tasks.forEach((task, indexInChapter) => {
    TASK_INDEX.set(task.id, { task, chapter, chapterIdx, indexInChapter, globalIndex: gi++ })
  })
})

export const TOTAL_XP = ALL_TASKS.reduce((a, t) => a + t.xp, 0) // 720

/** Level N starts at XP_THRESHOLDS[N-1]. 720 XP total → max level 6 in v1. */
export const XP_THRESHOLDS = [0, 100, 220, 360, 520, 700, 900, 1150]

export function levelForXp(xp) {
  let level = 1
  while (level < XP_THRESHOLDS.length && xp >= XP_THRESHOLDS[level]) level++
  const floor = XP_THRESHOLDS[level - 1]
  const ceil = XP_THRESHOLDS[level] ?? floor + 250
  return { level, into: xp - floor, span: ceil - floor, next: ceil }
}

/**
 * Badges. `check(snap)` runs after each completion against a snapshot:
 *   { completedCount, chapterDone(id), streak, level, skyHour, nightAmount }
 * Earned badges are never re-evaluated (the store skips them).
 */
export const BADGES = [
  { id: 'first-steps',      name: 'First Steps',      icon: '🥾', hint: 'Complete your first task',            check: (s) => s.completedCount >= 1 },
  { id: 'trailhead-done',   name: 'Trailhead Pioneer', icon: '🌿', hint: 'Finish the Rainforest Trailhead',    check: (s) => s.chapterDone('trailhead') },
  { id: 'river-done',       name: 'River Crosser',    icon: '🌉', hint: 'Finish the River Crossing',           check: (s) => s.chapterDone('river') },
  { id: 'highlands-done',   name: 'Boulder Strider',  icon: '🪨', hint: 'Finish the Boulder Highlands',        check: (s) => s.chapterDone('highlands') },
  { id: 'summit-done',      name: 'Peak Finisher',    icon: '⛰️', hint: 'Finish the Summit Push',              check: (s) => s.chapterDone('summit') },
  { id: 'summit-conqueror', name: 'Apo Conqueror',    icon: '🏆', hint: 'Complete the whole expedition',       check: (s) => s.completedCount >= ALL_TASKS.length },
  { id: 'halfway',          name: 'Halfway Up',       icon: '🧗', hint: 'Complete 10 tasks',                   check: (s) => s.completedCount >= 10 },
  { id: 'streak-3',         name: '3-Day Trekker',    icon: '🔥', hint: 'Keep a 3-day streak',                 check: (s) => s.streak >= 3 },
  { id: 'streak-7',         name: 'Week Wanderer',    icon: '🌋', hint: 'Keep a 7-day streak',                 check: (s) => s.streak >= 7 },
  { id: 'night-owl',        name: 'Night Owl',        icon: '🦉', hint: 'Complete a task under the night sky', check: (s) => s.nightAmount > 0.6 },
  { id: 'early-bird',       name: 'Early Bird',       icon: '🐦', hint: 'Complete a task at dawn (5–8 sky time)', check: (s) => s.skyHour >= 5 && s.skyHour < 8 },
  { id: 'level-5',          name: 'Seasoned Climber', icon: '🎖️', hint: 'Reach level 5',                      check: (s) => s.level >= 5 },
]
