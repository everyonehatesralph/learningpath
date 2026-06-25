<template>
  <!--
    The Manila Railway Adventure — Optional Design 3 root.
    Single-screen edition: the WHOLE serpentine line lives in one viewport
    (no scrolling, no camera). Opens on the Route Map, cross-dissolves into
    the diorama; tapping the active station departs the train to the next
    stop in full view. Sky + lighting come from the player's own local time.
  -->
  <div ref="stageEl" class="rw-stage" :style="tokensStyle" @keydown="onKeydown">
    <div
      ref="frameEl"
      class="rw-frame"
      :class="{ locked: mode !== 'line' }"
      :inert="depotOpen || mode !== 'line'"
      @focusin="onFocusIn"
    >
      <RailwayScene
        v-if="world"
        ref="sceneRef"
        :world="world"
        :night="night"
        :calm="calm"
        :lite="lite"
        :completed-count="completedCount"
        @activate="onActivate"
      />
    </div>

    <Transition name="rwmap">
      <RailwayMap
        v-if="mode !== 'line'"
        class="rw-map"
        :class="{ calm }"
        :progress="chapterProgress"
        :completed-count="completedCount"
        :percent="journeyPercent"
        :calm="calm"
        @enter="enterLine"
        @jump="enterLine"
      />
    </Transition>

    <RailwayHud
      :xp="xp"
      :level-info="levelInfo"
      :streak="state.streak.count"
      :streak-done-today="streakDoneToday"
      :chapter="hudChapter"
      :chapter-idx="hudChapterIdx"
      :next-station="currentStation"
      :map-open="mode === 'map'"
      @open-depot="openDepot"
      @toggle-map="toggleMap"
    />

    <RailwayDepot
      :open="depotOpen"
      :section="depotSection"
      :chapters="chapterProgress"
      :earned="state.badges"
      :upcoming="upcoming"
      :percent="journeyPercent"
      :xp="xp"
      :total-xp="totalXp"
      :level-info="levelInfo"
      :streak="state.streak.count"
      :completed-count="completedCount"
      @close="depotOpen = false"
      @jump="onDepotJump"
      @reset="onReset"
    />

    <!-- celebrations -->
    <div class="rw-cele" aria-hidden="false">
      <Transition name="ctoast">
        <div v-if="toastBadge" class="c-toast" role="status">
          <span class="c-ico">{{ toastBadge.icon }}</span>
          <span><b>Badge earned!</b><small>{{ toastBadge.name }}</small></span>
        </div>
      </Transition>
      <Transition name="cban">
        <div v-if="banner" class="c-banner" role="status">🚉 <b>{{ banner }} complete!</b></div>
      </Transition>
      <Transition name="ccard">
        <div v-if="lineCard" class="c-card-wrap" @keydown.esc.stop="lineCard = false">
          <div ref="cardEl" class="c-card" role="dialog" aria-modal="true" aria-label="Railway complete" tabindex="-1">
            <div class="c-flag" aria-hidden="true">🇵🇭</div>
            <h2>End of the line!</h2>
            <p>You conducted the whole Manila Railway — {{ xp.toLocaleString() }} XP, level {{ levelInfo.level }}, {{ Object.keys(state.badges).length }} badges.</p>
            <div class="c-row">
              <button type="button" class="c-btn c-light" @click="lineCard = false">Enjoy the ride</button>
              <button type="button" class="c-btn" @click="onReset(); lineCard = false">Restart journey</button>
            </div>
          </div>
        </div>
      </Transition>
      <div v-if="confetti" class="c-confetti" aria-hidden="true">
        <i v-for="(p, i) in pieces" :key="i" :style="p"></i>
      </div>
    </div>

    <div class="rw-toast" :class="{ show: toastShow }" role="status">{{ toastMsg }}</div>
    <span class="rw-live" aria-live="polite">{{ liveMsg }}</span>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import RailwayScene from './RailwayScene.vue'
import RailwayMap from './RailwayMap.vue'
import RailwayHud from './RailwayHud.vue'
import RailwayDepot from './RailwayDepot.vue'
import { buildRailway } from './railwayLayout.js'
import { railwayVars } from './railwayTheme.js'
import { STATION_INDEX, RAIL_CHAPTERS } from './railway.js'
import { useRailway } from './useRailway.js'
import { useSkyTime } from '../../shared/heaven/useSkyTime'
import { useSkyColors } from '../../shared/heaven/useSkyColors'
import { usePerformance } from '../../shared/composables/usePerformance.js'

const props = defineProps({ previewHour: { default: null } })

/* ── sky: the PLAYER's local time drives the world's light ── */
const { fractionalHour, phase, setPreviewHour } = useSkyTime({ previewHour: props.previewHour })
watch(() => props.previewHour, (h) => setPreviewHour(h ?? null))
const { colors } = useSkyColors(fractionalHour)
const night = computed(() => colors.value?.nightAmount ?? 0)
const golden = computed(() => (['sunrise', 'sunset', 'goldenHour'].includes(phase.value) ? 0.2 : 0))
const tokensStyle = computed(() => ({
  ...railwayVars(night.value),
  '--rw-golden': String(golden.value),
  // live sky bands — each shelf paints its own phase-accurate sky backdrop
  '--rw-skyA': colors.value.skyMid,
  '--rw-skyB': colors.value.skyLower,
  '--rw-skyC': colors.value.skyBottom,
  '--rw-hazeC': colors.value.haze,
}))

const { reduced, lite } = usePerformance()
const prefersReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const calm = computed(() => reduced.value || prefersReduce)

/* ── progress store ── */
const store = useRailway()
const { state, xp, totalXp, levelInfo, currentStation, chapterProgress, journeyPercent, upcoming, streakDoneToday, lastEvent } = store
const completedCount = computed(() => state.completed.length)
const currentIdx = computed(() => Math.min(completedCount.value, 19))
const hudChapterIdx = computed(() => (currentStation.value ? STATION_INDEX.get(currentStation.value.id).chapterIdx : RAIL_CHAPTERS.length - 1))
const hudChapter = computed(() => chapterProgress.value[hudChapterIdx.value])

/* ── world + modes (intro | line | map) — crossfade only, nothing scrolls ── */
const stageEl = ref(null)
const frameEl = ref(null)
const sceneRef = ref(null)
const world = ref(null)
const mode = ref('intro')

let introT = 0
function enterLine() {
  window.clearTimeout(introT)
  mode.value = 'line'
}
function startIntro() {
  mode.value = 'intro'
  introT = window.setTimeout(enterLine, 1600)
}
function toggleMap() {
  if (mode.value === 'line') mode.value = 'map'
  else enterLine()
}

/* ── interaction ── */
const toastMsg = ref('')
const toastShow = ref(false)
let toastT = 0
function showToast(msg) {
  toastMsg.value = msg
  toastShow.value = true
  window.clearTimeout(toastT)
  toastT = window.setTimeout(() => (toastShow.value = false), 2200)
}
const liveMsg = ref('')
let departing = false

async function onActivate(stationId) {
  const entry = STATION_INDEX.get(stationId)
  if (!entry || mode.value !== 'line' || departing) return
  if (state.completed.includes(stationId)) {
    showToast('Already conquered ⭐')
    return
  }
  if (currentStation.value?.id !== stationId) {
    sceneRef.value?.wiggleStation(entry.globalIndex)
    showToast('🚂 Arrive at the earlier stations first!')
    return
  }
  const ev = store.completeStation(stationId, { skyHour: fractionalHour.value, nightAmount: night.value })
  if (!ev) return
  departing = true
  sceneRef.value?.playArrive(entry.globalIndex, ev.xpGained)
  const fromIdx = entry.globalIndex
  const toIdx = Math.min(fromIdx + 1, 19)
  if (!ev.lineDone && toIdx !== fromIdx) {
    await new Promise((r) => setTimeout(r, 450))
    await (sceneRef.value?.rideTo(fromIdx, toIdx) ?? Promise.resolve())
  }
  departing = false
}

/* ── celebrations (badge queue · chapter banner · end-of-line card) ── */
const toastBadge = ref(null)
const banner = ref(null)
const lineCard = ref(false)
const cardEl = ref(null)
const confetti = ref(false)
const pieces = ref([])
const timers = new Set()
const later = (fn, ms) => {
  const t = window.setTimeout(() => { timers.delete(t); fn() }, ms)
  timers.add(t)
}
const queue = []
let showing = false
function pump() {
  if (showing || !queue.length) return
  showing = true
  toastBadge.value = queue.shift()
  later(() => {
    toastBadge.value = null
    later(() => { showing = false; pump() }, 240)
  }, 2400)
}
const COLORS = ['#F9D03F', '#E8543F', '#6BCBFF', '#80ED99', '#F4A8C0']
function burst() {
  if (calm.value) return
  pieces.value = Array.from({ length: 22 }, (_, i) => ({
    left: Math.random() * 100 + '%',
    background: COLORS[i % COLORS.length],
    animationDelay: Math.random() * 0.35 + 's',
    animationDuration: 1.3 + Math.random() * 0.9 + 's',
  }))
  confetti.value = true
  later(() => (confetti.value = false), 2600)
}

watch(lastEvent, (ev) => {
  if (!ev) return
  if (ev.type === 'reset') {
    liveMsg.value = 'Journey reset — back to Intramuros Gate.'
    sceneRef.value?.placeTrain(0)
    return
  }
  if (ev.type !== 'complete') return
  let msg = `+${ev.xpGained} XP! ${ev.station.name} complete.`
  if (ev.lineDone) msg += ' You conducted the whole railway!'
  else if (ev.chapterDone) msg += ` ${ev.chapter.name} finished!`
  for (const b of ev.newBadges) {
    queue.push(b)
    msg += ` Badge earned: ${b.name}.`
  }
  pump()
  liveMsg.value = msg
  if (ev.lineDone) {
    later(() => {
      lineCard.value = true
      burst()
      nextTick(() => cardEl.value?.focus())
    }, 900)
  } else if (ev.chapterDone) {
    banner.value = ev.chapter.name
    burst()
    later(() => (banner.value = null), 2800)
  }
})

/* ── depot ── */
const depotOpen = ref(false)
const depotSection = ref('progress')
function openDepot(section) {
  depotSection.value = section || 'progress'
  depotOpen.value = true
}
function onDepotJump(ci) {
  depotOpen.value = false
  enterLine()
  nextTick(() => sceneRef.value?.focusStation(Math.min(ci * 5 + Math.max(0, Math.min(4, completedCount.value - ci * 5)), 19)))
}
function onReset() {
  depotOpen.value = false
  store.reset()
}

/* ── keyboard ── */
let focusIdx = null
function onFocusIn(e) {
  const host = e.target.closest?.('[data-i]')
  if (host) focusIdx = Number(host.dataset.i)
}
function onKeydown(e) {
  if (e.key === 'Escape') {
    if (depotOpen.value) { depotOpen.value = false; return }
    if (lineCard.value) { lineCard.value = false; return }
    if (mode.value === 'map') enterLine()
    return
  }
  if (mode.value !== 'line') return
  const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
  if (!dir) return
  e.preventDefault()
  const from = focusIdx ?? currentIdx.value - dir
  sceneRef.value?.focusStation(Math.max(0, Math.min(19, from + dir)))
}

/* ── lifecycle ── */
let ro = null
let lastW = 0
let lastH = 0
let resizeT = 0
onMounted(() => {
  lastW = frameEl.value.clientWidth
  lastH = frameEl.value.clientHeight
  world.value = buildRailway(lastW, lastH)
  nextTick(() => {
    sceneRef.value?.placeTrain(currentIdx.value)
    startIntro()
  })
  ro = new ResizeObserver(() => {
    const w = frameEl.value?.clientWidth ?? 0
    const h = frameEl.value?.clientHeight ?? 0
    if (Math.abs(w - lastW) < 40 && Math.abs(h - lastH) < 40) return
    window.clearTimeout(resizeT)
    resizeT = window.setTimeout(() => {
      lastW = w
      lastH = h
      world.value = buildRailway(w, h)
      nextTick(() => sceneRef.value?.placeTrain(currentIdx.value))
    }, 180)
  })
  ro.observe(stageEl.value)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  window.clearTimeout(resizeT)
  window.clearTimeout(introT)
  window.clearTimeout(toastT)
  for (const t of timers) window.clearTimeout(t)
})
</script>

<style scoped>
.rw-stage { position: absolute; inset: 0; overflow: hidden; }
.rw-stage::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 2;
  background: #ff9a3d; mix-blend-mode: soft-light;
  opacity: var(--rw-golden, 0); transition: opacity 1.2s ease;
}

.rw-frame { position: absolute; inset: 0; overflow: hidden; transition: opacity 0.45s ease; }
.rw-frame.locked { opacity: 0; }
.rw-frame > svg { position: absolute; inset: 0; }

.rw-map { z-index: 6; }
.rwmap-enter-active, .rwmap-leave-active { transition: opacity 0.5s ease; }
.rwmap-enter-from, .rwmap-leave-to { opacity: 0; }

/* celebrations */
.rw-cele { position: absolute; inset: 0; pointer-events: none; z-index: 14; overflow: hidden; }
.c-toast {
  position: absolute; top: 64px; left: 50%; transform: translateX(-50%);
  display: flex; align-items: center; gap: 10px;
  background: rgba(20, 27, 16, 0.92); color: #ffe9b8;
  border: 1px solid rgba(255, 216, 107, 0.5); border-radius: 14px;
  padding: 9px 16px; box-shadow: 0 8px 26px rgba(0, 0, 0, 0.4);
}
.c-ico { font-size: 24px; }
.c-toast b { display: block; font-size: 13px; }
.c-toast small { display: block; font-size: 12px; color: #ffd86b; }
.ctoast-enter-active, .ctoast-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.ctoast-enter-from, .ctoast-leave-to { opacity: 0; transform: translateX(-50%) translateY(-10px); }

.c-banner {
  position: absolute; top: 34%; left: 50%; transform: translate(-50%, -50%);
  font-size: 19px; color: #fff;
  background: rgba(16, 30, 40, 0.9); border: 2px solid rgba(91, 163, 232, 0.55);
  border-radius: 999px; padding: 12px 26px; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
}
.cban-enter-active { transition: opacity 0.3s ease, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1); }
.cban-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.cban-enter-from { opacity: 0; transform: translate(-50%, -50%) scale(0.7); }
.cban-leave-to { opacity: 0; transform: translate(-50%, -60%); }

.c-card-wrap { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(6, 12, 18, 0.55); pointer-events: auto; }
.c-card {
  width: min(380px, 88vw); text-align: center;
  background: rgba(18, 26, 34, 0.97); color: #eef3fa;
  border: 1px solid rgba(255, 216, 107, 0.45); border-radius: 20px;
  padding: 24px 22px 20px; box-shadow: 0 22px 70px rgba(0, 0, 0, 0.55);
}
.c-flag { font-size: 44px; }
.c-card h2 { margin: 8px 0 6px; font-size: 22px; }
.c-card p { margin: 0 0 16px; font-size: 13.5px; color: #b9c6d6; line-height: 1.5; }
.c-btn { font: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer;
  color: #1c2a12; background: linear-gradient(#ffe9a3, #ffd86b);
  border: 0; border-bottom: 3px solid #c9a23c; border-radius: 12px; padding: 10px 16px; }
.c-light { background: rgba(255, 255, 255, 0.1); color: #dfe7f0; border-bottom-color: rgba(255, 255, 255, 0.18); }
.c-row { display: flex; gap: 10px; justify-content: center; }
.ccard-enter-active { transition: opacity 0.3s ease; }
.ccard-enter-active .c-card { transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1); }
.ccard-leave-active { transition: opacity 0.25s ease; }
.ccard-enter-from { opacity: 0; }
.ccard-enter-from .c-card { transform: scale(0.8) translateY(20px); }
.ccard-leave-to { opacity: 0; }

.c-confetti { position: absolute; inset: 0; }
.c-confetti i { position: absolute; top: -12px; width: 9px; height: 9px; border-radius: 2px;
  animation-name: rwFall; animation-timing-function: ease-in; animation-fill-mode: both; }
@keyframes rwFall { from { transform: translateY(0) rotate(0deg); opacity: 1; } to { transform: translateY(105vh) rotate(540deg); opacity: 0.7; } }

.rw-toast {
  position: absolute; left: 50%; top: 58px; transform: translateX(-50%) translateY(-8px);
  background: rgba(50, 36, 12, 0.92); color: #ffe9b8;
  border-radius: 999px; padding: 8px 18px;
  font-size: 13.5px; font-weight: 700;
  opacity: 0; pointer-events: none; z-index: 16;
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.rw-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

.rw-live { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
</style>
