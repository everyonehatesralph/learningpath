/**
 * useRailway — singleton progress store for the Manila Railway Adventure.
 * Same proven shape as useExpedition (linear unlock, derived XP/level,
 * streaks, badge snapshots, versioned localStorage envelope), with its own
 * key so the two journeys never collide.
 */
import { reactive, computed, ref } from 'vue'
import { RAIL_CHAPTERS, ALL_STATIONS, STATION_INDEX, RAIL_BADGES, levelForXp, RAIL_TOTAL_XP } from './railway.js'

const KEY = 'peech.railway.v1'
const DEBUG_KEY = 'peech.railway.debug'

function todayStr(now = new Date()) {
  return now.toLocaleDateString('en-CA')
}
function yesterdayStr(now = new Date()) {
  const d = new Date(now)
  d.setDate(d.getDate() - 1)
  return todayStr(d)
}

function freshState() {
  return { completed: [], streak: { count: 0, lastDay: null }, badges: {} }
}

function load() {
  const base = freshState()
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (raw && raw.v === 1) {
      if (Array.isArray(raw.completed)) base.completed = raw.completed.filter((id) => STATION_INDEX.has(id))
      if (raw.streak && typeof raw.streak.count === 'number') {
        base.streak = { count: Math.max(0, raw.streak.count | 0), lastDay: raw.streak.lastDay ?? null }
      }
      if (raw.badges && typeof raw.badges === 'object') base.badges = { ...raw.badges }
    }
  } catch { /* corrupt storage → fresh journey */ }

  try {
    if (import.meta.env.DEV) {
      const n = parseInt(localStorage.getItem(DEBUG_KEY), 10)
      if (Number.isFinite(n) && n >= 0) {
        base.completed = ALL_STATIONS.slice(0, Math.min(n, ALL_STATIONS.length)).map((s) => s.id)
      }
    }
  } catch { /* no-op */ }
  return base
}

const state = reactive(load())

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ...state })) } catch { /* private mode */ }
}

const completedSet = computed(() => new Set(state.completed))
const xp = computed(() => state.completed.reduce((a, id) => a + (STATION_INDEX.get(id)?.station.xp ?? 0), 0))
const levelInfo = computed(() => levelForXp(xp.value))
const currentStation = computed(() => ALL_STATIONS.find((s) => !completedSet.value.has(s.id)) ?? null)
const chapterProgress = computed(() =>
  RAIL_CHAPTERS.map((ch) => {
    const done = ch.stations.filter((s) => completedSet.value.has(s.id)).length
    return { id: ch.id, name: ch.name, tagline: ch.tagline, theme: ch.theme, done, total: ch.stations.length, complete: done === ch.stations.length }
  }),
)
const journeyPercent = computed(() => Math.round((state.completed.length / ALL_STATIONS.length) * 100))
const upcoming = computed(() => ALL_STATIONS.filter((s) => !completedSet.value.has(s.id)).slice(0, 3))
const streakDoneToday = computed(() => state.streak.lastDay === todayStr())

const lastEvent = ref(null)
let eventSeq = 0

function chapterDoneById(id) {
  const ch = RAIL_CHAPTERS.find((c) => c.id === id)
  return !!ch && ch.stations.every((s) => completedSet.value.has(s.id))
}

/** Arrive at (complete) the current frontier station. ctx: {skyHour, nightAmount}. */
function completeStation(stationId, ctx = {}) {
  if (currentStation.value?.id !== stationId) return null
  const entry = STATION_INDEX.get(stationId)
  state.completed.push(stationId)

  const today = todayStr()
  if (state.streak.lastDay !== today) {
    state.streak.count = state.streak.lastDay === yesterdayStr() ? state.streak.count + 1 : 1
    state.streak.lastDay = today
  }

  const snap = {
    completedCount: state.completed.length,
    chapterDone: chapterDoneById,
    streak: state.streak.count,
    level: levelInfo.value.level,
    skyHour: ctx.skyHour ?? 12,
    nightAmount: ctx.nightAmount ?? 0,
  }
  const newBadges = []
  for (const b of RAIL_BADGES) {
    if (!state.badges[b.id] && b.check(snap)) {
      state.badges[b.id] = new Date().toISOString()
      newBadges.push(b)
    }
  }
  persist()

  const event = {
    seq: ++eventSeq,
    type: 'complete',
    stationId,
    station: entry.station,
    chapter: entry.chapter,
    xpGained: entry.station.xp,
    newBadges,
    chapterDone: chapterDoneById(entry.chapter.id),
    lineDone: state.completed.length === ALL_STATIONS.length,
  }
  lastEvent.value = event
  return event
}

function reset() {
  Object.assign(state, freshState())
  state.badges = {}
  state.streak = { count: 0, lastDay: null }
  state.completed.length = 0
  persist()
  lastEvent.value = { seq: ++eventSeq, type: 'reset' }
}

export function useRailway() {
  return {
    state,
    completedSet,
    xp,
    totalXp: RAIL_TOTAL_XP,
    levelInfo,
    currentStation,
    chapterProgress,
    journeyPercent,
    upcoming,
    streakDoneToday,
    lastEvent,
    completeStation,
    reset,
  }
}
