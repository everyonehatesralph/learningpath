/**
 * useExpedition — singleton progress store for the Mount Apo Expedition.
 *
 * Holds what the student earned: completed tasks, daily streak, badges.
 * XP / level / current-task are derived, never stored (storage can't drift
 * from the data file). Persisted to localStorage as a versioned envelope.
 *
 * Components subscribe to `lastEvent` for celebration moments — exactly one
 * event per successful completion, with everything the UI needs to react.
 */
import { reactive, computed, ref } from 'vue'
import { CHAPTERS, ALL_TASKS, TASK_INDEX, BADGES, levelForXp, TOTAL_XP } from './expedition.js'

const KEY = 'peech.expedition.v1'
const DEBUG_KEY = 'peech.expedition.debug'

/** Local calendar day, e.g. "2026-06-11" (en-CA gives ISO order). */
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
      if (Array.isArray(raw.completed)) {
        base.completed = raw.completed.filter((id) => TASK_INDEX.has(id))
      }
      if (raw.streak && typeof raw.streak.count === 'number') {
        base.streak = { count: Math.max(0, raw.streak.count | 0), lastDay: raw.streak.lastDay ?? null }
      }
      if (raw.badges && typeof raw.badges === 'object') base.badges = { ...raw.badges }
    }
  } catch { /* corrupt storage → fresh expedition */ }

  // DEV-only QA hook: peech.expedition.debug = "12" → first 12 tasks done on load
  try {
    if (import.meta.env.DEV) {
      const n = parseInt(localStorage.getItem(DEBUG_KEY), 10)
      if (Number.isFinite(n) && n >= 0) {
        base.completed = ALL_TASKS.slice(0, Math.min(n, ALL_TASKS.length)).map((t) => t.id)
      }
    }
  } catch { /* no-op */ }
  return base
}

const state = reactive(load())

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, ...state }))
  } catch { /* quota / private mode — progress just won't survive reload */ }
}

// ── derived ──
const completedSet = computed(() => new Set(state.completed))
const xp = computed(() => state.completed.reduce((a, id) => a + (TASK_INDEX.get(id)?.task.xp ?? 0), 0))
const levelInfo = computed(() => levelForXp(xp.value))
const currentTask = computed(() => ALL_TASKS.find((t) => !completedSet.value.has(t.id)) ?? null)
const chapterProgress = computed(() =>
  CHAPTERS.map((ch) => {
    const done = ch.tasks.filter((t) => completedSet.value.has(t.id)).length
    return { id: ch.id, name: ch.name, tagline: ch.tagline, done, total: ch.tasks.length, complete: done === ch.tasks.length }
  }),
)
const expeditionPercent = computed(() => Math.round((state.completed.length / ALL_TASKS.length) * 100))
const upcomingTasks = computed(() => ALL_TASKS.filter((t) => !completedSet.value.has(t.id)).slice(0, 3))
const streakDoneToday = computed(() => state.streak.lastDay === todayStr())

// celebration bus — one event per completion, consumed via watch()
const lastEvent = ref(null)
let eventSeq = 0

function chapterDoneById(id) {
  const ch = CHAPTERS.find((c) => c.id === id)
  return !!ch && ch.tasks.every((t) => completedSet.value.has(t.id))
}

/**
 * Complete the current task. Linear unlock: only the active frontier task is
 * accepted. ctx carries sky readings for the time-of-day badges:
 *   { skyHour?: number, nightAmount?: number }
 * Returns the emitted event, or null if the tap was not legal.
 */
function completeTask(taskId, ctx = {}) {
  if (currentTask.value?.id !== taskId) return null
  const entry = TASK_INDEX.get(taskId)
  state.completed.push(taskId)

  // streak: same day no-op · consecutive day +1 · gap (or first ever) resets to 1
  const today = todayStr()
  if (state.streak.lastDay !== today) {
    state.streak.count = state.streak.lastDay === yesterdayStr() ? state.streak.count + 1 : 1
    state.streak.lastDay = today
  }

  // badges: evaluate unearned only, snapshot-based
  const snap = {
    completedCount: state.completed.length,
    chapterDone: chapterDoneById,
    streak: state.streak.count,
    level: levelInfo.value.level,
    skyHour: ctx.skyHour ?? 12,
    nightAmount: ctx.nightAmount ?? 0,
  }
  const newBadges = []
  for (const b of BADGES) {
    if (!state.badges[b.id] && b.check(snap)) {
      state.badges[b.id] = new Date().toISOString()
      newBadges.push(b)
    }
  }
  persist()

  const event = {
    seq: ++eventSeq,
    type: 'complete',
    taskId,
    task: entry.task,
    chapter: entry.chapter,
    xpGained: entry.task.xp,
    newBadges,
    chapterDone: chapterDoneById(entry.chapter.id),
    summitDone: state.completed.length === ALL_TASKS.length,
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

export function useExpedition() {
  return {
    state,
    completedSet,
    xp,
    totalXp: TOTAL_XP,
    levelInfo,
    currentTask,
    chapterProgress,
    expeditionPercent,
    upcomingTasks,
    streakDoneToday,
    lastEvent,
    completeTask,
    reset,
  }
}
