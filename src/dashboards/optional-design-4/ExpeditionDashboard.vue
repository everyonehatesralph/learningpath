<template>
  <!--
    Mount Apo Expedition — Grade 7-9 dashboard root.
    Camera modes: intro (whole-mountain establishing shot, then a glide to the
    current landmark) → trail (native scroll up the mountain) ⇄ overview (the
    expedition map: fitted miniature + chapter cards). The painterly scene is
    re-lit from the same Manila sky the HeavenBackground behind it shows.
  -->
  <div ref="stageEl" class="exp-stage" :style="tokensStyle" @keydown="onKeydown">
    <div
      ref="scrollEl"
      class="exp-scroll"
      :class="{ locked: mode !== 'trail' }"
      :inert="drawerOpen || mode !== 'trail'"
      @scroll.passive="onScroll"
      @focusin="onFocusIn"
    >
      <div v-if="world" class="exp-world" :style="worldStyle">
        <MountainScene
          ref="sceneRef"
          :world="world"
          :night="night"
          :calm="calm"
          :lite="lite"
          :completed-count="completedCount"
          :sleeping="sleeping"
          @activate="onActivate"
        />
        <div
          v-for="band in world.bands"
          :key="'sent' + band.chapterIdx"
          class="exp-sentinel"
          :data-band="band.chapterIdx"
          :style="{ top: band.yTop + 'px', height: band.yBottom - band.yTop + 'px' }"
        ></div>
      </div>
    </div>

    <!-- the establishing shot / expedition map: the whole Mount Apo in one
         wide vista, crossfading into the immersive trail view -->
    <Transition name="vista">
      <MountainVista
        v-if="mode !== 'trail'"
        class="exp-vista"
        :class="{ calm }"
        :progress="chapterProgress"
        :completed-count="completedCount"
        :summit-done="completedCount === 20"
        :calm="calm"
        @enter="onVistaEnter"
        @jump="jumpToChapter"
      />
    </Transition>

    <span class="exp-live" aria-live="polite">{{ liveMsg }}</span>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { gsap } from 'gsap'
import MountainScene from './MountainScene.vue'
import MountainVista from './MountainVista.vue'
import { buildWorld } from './expeditionLayout.js'
import { paletteVars } from './relight.js'
import { CHAPTERS, TASK_INDEX } from './expedition.js'
import { useExpedition } from './useExpedition.js'
import { useSkyTime } from '../../shared/heaven/useSkyTime'
import { useSkyColors } from '../../shared/heaven/useSkyColors'
import { usePerformance } from '../../shared/composables/usePerformance.js'
import { design } from '../../shared/composables/useDesignSettings.js'

const props = defineProps({ previewHour: { default: null } })

/* ── sky: same Manila clock + theme previewHour the heaven behind us uses ── */
const { fractionalHour, phase, setPreviewHour } = useSkyTime({ timezone: 'Asia/Manila', previewHour: props.previewHour })
watch(() => props.previewHour, (h) => setPreviewHour(h ?? null))
const { colors } = useSkyColors(fractionalHour)
const night = computed(() => colors.value?.nightAmount ?? 0)
const golden = computed(() => (['sunrise', 'sunset', 'goldenHour'].includes(phase.value) ? 0.22 : 0))
const tokensStyle = computed(() => ({ ...paletteVars(design.expedition, night.value), '--exp-golden': String(golden.value) }))

/* ── performance / motion gating ── */
const { reduced, lite } = usePerformance()
const prefersReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const calm = computed(() => reduced.value || prefersReduce)

/* ── progress store ── */
const store = useExpedition()
const { state, xp, totalXp, levelInfo, currentTask, chapterProgress, expeditionPercent, upcomingTasks, streakDoneToday, lastEvent } = store
const completedCount = computed(() => state.completed.length)
const currentIdx = computed(() => Math.min(completedCount.value, 19))
const hudChapter = computed(() => {
  const ci = currentTask.value ? TASK_INDEX.get(currentTask.value.id).chapterIdx : CHAPTERS.length - 1
  return chapterProgress.value[ci]
})

/* ── world + camera ──
   The "camera" is two layers: the wide MountainVista (intro/overview) and the
   native-scroll trail view. Transitions are a crossfade + a short settle
   tween of scrollTop — no transform/scroll handoff to go wrong. */
const stageEl = ref(null)
const scrollEl = ref(null)
const sceneRef = ref(null)
const world = ref(null)
const mode = ref('intro') // intro | trail | overview

const worldStyle = computed(() => ({ height: (world.value?.H ?? 0) + 'px' }))

const stageH = () => stageEl.value?.clientHeight ?? 0
const targetYFor = (i) => {
  const n = world.value.nodes[Math.max(0, Math.min(i, world.value.nodes.length - 1))]
  return Math.max(0, Math.min(n.y - stageH() * 0.55, world.value.H - stageH()))
}

/** Crossfade from the vista into the trail, settling on targetY. */
function enterTrail(targetY) {
  window.clearTimeout(introT)
  mode.value = 'trail'
  nextTick(() => {
    gsap.killTweensOf(scrollEl.value)
    if (calm.value) {
      scrollEl.value.scrollTop = targetY
    } else {
      // start slightly below and drift up — a small "arriving on foot" beat
      scrollEl.value.scrollTop = Math.min(targetY + 150, world.value.H - stageH())
      gsap.to(scrollEl.value, { scrollTop: targetY, duration: 1.0, ease: 'power2.out' })
    }
    applyParallax()
  })
}

function startIntro() {
  mode.value = 'intro'
  scrollEl.value.scrollTop = targetYFor(currentIdx.value) // preload under the vista
  introT = window.setTimeout(() => enterTrail(targetYFor(currentIdx.value)), 1500)
}

function onVistaEnter() {
  enterTrail(targetYFor(currentIdx.value))
}

function toggleOverview() {
  if (mode.value === 'trail') mode.value = 'overview'
  else enterTrail(targetYFor(currentIdx.value))
}

function jumpToChapter(ci) {
  if (mode.value === 'trail') return
  const firstIncomplete = ci * 5 + Math.min(4, Math.max(0, completedCount.value - ci * 5))
  const target = completedCount.value >= (ci + 1) * 5 ? ci * 5 + 4 : firstIncomplete
  enterTrail(targetYFor(target))
}

/* ── scroll parallax: each ridge set drifts relative to its own anchor as
   the viewport passes it (transform-only, rAF-throttled) ── */
let raf = 0
const pclamp = (v, m) => Math.max(-m, Math.min(m, v))
function applyParallax() {
  raf = 0
  if (!sceneRef.value || calm.value) return
  const st = scrollEl.value.scrollTop
  const center = st + stageH() * 0.55
  const drive = (group, factor, max) => {
    if (!group) return
    for (const set of group.children) {
      const off = pclamp((center - Number(set.dataset.anchor)) * factor, max)
      set.setAttribute('transform', `translate(0 ${off.toFixed(1)})`)
    }
  }
  drive(sceneRef.value.farG, 0.22, 110)
  drive(sceneRef.value.midG, 0.12, 70)
}
function onScroll() {
  if (!raf) raf = requestAnimationFrame(applyParallax)
}

/* ── band sleep: pause idle animation in offscreen chapters ── */
const sleeping = ref([])
let io = null
function setupObserver() {
  io?.disconnect()
  const asleep = new Set(world.value.bands.map((b) => b.chapterIdx))
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const ci = Number(e.target.dataset.band)
        if (e.isIntersecting) asleep.delete(ci)
        else asleep.add(ci)
      }
      sleeping.value = [...asleep]
    },
    { root: scrollEl.value, rootMargin: '180px 0px' },
  )
  for (const s of scrollEl.value.querySelectorAll('.exp-sentinel')) io.observe(s)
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

function onActivate(taskId) {
  const entry = TASK_INDEX.get(taskId)
  if (!entry || mode.value !== 'trail') return
  if (state.completed.includes(taskId)) {
    showToast('Already conquered ⭐')
    return
  }
  if (currentTask.value?.id !== taskId) {
    sceneRef.value?.wiggleNode(entry.globalIndex)
    showToast('🥾 Finish the earlier tasks first!')
    return
  }
  const ev = store.completeTask(taskId, { skyHour: fractionalHour.value, nightAmount: night.value })
  if (!ev) return
  sceneRef.value?.playComplete(taskId, ev.xpGained)
  if (!ev.summitDone) {
    window.clearTimeout(followT)
    followT = window.setTimeout(() => {
      if (mode.value !== 'trail') return
      const y = targetYFor(currentIdx.value)
      if (calm.value) scrollEl.value.scrollTop = y
      else gsap.to(scrollEl.value, { scrollTop: y, duration: 1.1, ease: 'power2.inOut' })
    }, 900)
  }
}

// screen-reader narration for every meaningful event
watch(lastEvent, (ev) => {
  if (!ev) return
  if (ev.type === 'reset') {
    liveMsg.value = 'Expedition reset — back to the trailhead.'
    window.setTimeout(() => {
      if (mode.value === 'trail') scrollEl.value.scrollTop = targetYFor(0)
    }, 60)
    return
  }
  if (ev.type !== 'complete') return
  let msg = `+${ev.xpGained} XP! ${ev.task.name} complete.`
  if (ev.summitDone) msg += ' You conquered Mount Apo!'
  else if (ev.chapterDone) msg += ` ${ev.chapter.name} finished!`
  for (const b of ev.newBadges) msg += ` Badge earned: ${b.name}.`
  liveMsg.value = msg
})

/* drawer/overview UI was removed (OD4 is scene-only); drawerOpen is kept solely
   for the scroll :inert guard, and stays false. */
const drawerOpen = ref(false)

/* ── keyboard: walk the trail with arrows, Esc backs out ── */
let focusIdx = null
function onFocusIn(e) {
  const host = e.target.closest?.('[data-i]')
  if (host) focusIdx = Number(host.dataset.i)
}
function onKeydown(e) {
  if (e.key === 'Escape') {
    if (drawerOpen.value) { drawerOpen.value = false; return }
    if (mode.value === 'overview') toggleOverview()
    return
  }
  if (mode.value !== 'trail') return
  const next = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
  if (!next) return
  e.preventDefault()
  const from = focusIdx ?? currentIdx.value - next // first press lands on the active node
  const to = Math.max(0, Math.min(19, from + next))
  sceneRef.value?.focusNode(to)
}

/* ── lifecycle: build, observe, resize-rebuild ── */
let ro = null
let lastW = 0
let resizeT = 0
let introT = 0
let followT = 0

onMounted(() => {
  // measure the scroll viewport (gutter-stable → excludes the scrollbar)
  lastW = scrollEl.value.clientWidth
  world.value = buildWorld(lastW, CHAPTERS)
  nextTick(() => {
    setupObserver()
    startIntro()
  })

  ro = new ResizeObserver(() => {
    const w = scrollEl.value?.clientWidth ?? 0
    if (Math.abs(w - lastW) < 48) return
    window.clearTimeout(resizeT)
    resizeT = window.setTimeout(() => {
      lastW = w
      gsap.killTweensOf(scrollEl.value)
      world.value = buildWorld(w, CHAPTERS)
      nextTick(() => {
        setupObserver()
        if (mode.value === 'trail') {
          scrollEl.value.scrollTop = targetYFor(currentIdx.value)
          applyParallax()
        } // vista modes re-fit automatically (preserveAspectRatio)
      })
    }, 180)
  })
  ro.observe(stageEl.value)
})

onBeforeUnmount(() => {
  ro?.disconnect()
  io?.disconnect()
  if (raf) cancelAnimationFrame(raf)
  window.clearTimeout(resizeT)
  window.clearTimeout(introT)
  window.clearTimeout(followT)
  window.clearTimeout(toastT)
  if (scrollEl.value) gsap.killTweensOf(scrollEl.value)
})
</script>

<style scoped>
.exp-stage { position: absolute; inset: 0; overflow: hidden; }

/* golden-hour warmth over the terrain only (HUD sits above it) */
.exp-stage::after {
  content: '';
  position: absolute; inset: 0; pointer-events: none; z-index: 2;
  background: #ff9a3d; mix-blend-mode: soft-light;
  opacity: var(--exp-golden, 0);
  transition: opacity 1.2s ease;
}

.exp-scroll {
  position: absolute; inset: 0;
  overflow-y: auto; overflow-x: hidden;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.28) transparent;
  scrollbar-gutter: stable; /* keep width identical before/after the world renders */
}
.exp-scroll { transition: opacity 0.45s ease; }
.exp-scroll.locked { overflow: hidden; opacity: 0; } /* cross-dissolve with the vista */

.exp-world { position: relative; width: 100%; }
.exp-world > svg { position: absolute; inset: 0; }

/* vista crossfade */
.exp-vista { z-index: 6; }
.vista-enter-active, .vista-leave-active { transition: opacity 0.5s ease; }
.vista-enter-from, .vista-leave-to { opacity: 0; }

.exp-sentinel { position: absolute; left: 0; width: 2px; pointer-events: none; visibility: hidden; }

/* visually-hidden live region */
.exp-live {
  position: absolute; width: 1px; height: 1px;
  margin: -1px; padding: 0; overflow: hidden;
  clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}
</style>
