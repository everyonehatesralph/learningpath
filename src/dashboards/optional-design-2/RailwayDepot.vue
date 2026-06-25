<template>
  <!-- The Depot — the railway's data-on-demand panel (badges, line, reset). -->
  <Transition name="dpt">
    <div v-if="open" class="dpt-wrap" @keydown.esc.stop="$emit('close')">
      <div class="dpt-backdrop" @click="$emit('close')"></div>
      <section ref="panelEl" class="dpt" role="dialog" aria-modal="true" aria-label="Railway depot" tabindex="-1">
        <header class="dpt-head">
          <span class="dpt-title">🚉 The Depot</span>
          <button class="dpt-x" type="button" aria-label="Close depot" @click="$emit('close')">✕</button>
        </header>

        <div ref="bodyEl" class="dpt-body">
          <div ref="secProgress" class="sec">
            <h3>Line progress</h3>
            <div class="bar"><i :style="{ width: percent + '%' }"></i><b>{{ percent }}%</b></div>
            <p class="muted">⚡ {{ xp.toLocaleString() }} / {{ totalXp.toLocaleString() }} XP · Level {{ levelInfo.level }} · 🔥 {{ streak }}-day streak · 🚃 {{ Math.floor(completedCount / 5) }} carriage{{ Math.floor(completedCount / 5) === 1 ? '' : 's' }} earned</p>
          </div>

          <div ref="secChapters" class="sec">
            <h3>Chapters</h3>
            <ul class="chl">
              <li v-for="(ch, ci) in chapters" :key="ch.id">
                <button type="button" class="row" @click="$emit('jump', ci)"
                        :aria-label="`Ride to ${ch.name}, ${ch.done} of ${ch.total} stations done${completedCount < ci * 5 ? ', locked' : ''}`">
                  <i class="dot" :style="{ background: COLORS[ci] }"></i>
                  <span class="main"><b>{{ ch.name }}</b><small>{{ ch.tagline }}</small></span>
                  <span class="count">{{ ch.complete ? '✓' : completedCount < ci * 5 ? '🔒' : `${ch.done}/${ch.total}` }}</span>
                </button>
              </li>
            </ul>
          </div>

          <div ref="secBadges" class="sec">
            <h3>Badges <small class="muted">{{ earnedCount }}/{{ badges.length }}</small></h3>
            <ul class="bgrid">
              <li v-for="b in badges" :key="b.id" class="bdg" :class="{ got: !!earned[b.id] }"
                  :title="earned[b.id] ? `${b.name} — earned` : `${b.name} — ${b.hint}`">
                <span class="ico" aria-hidden="true">{{ b.icon }}</span>
                <span class="nm">{{ b.name }}</span>
                <span class="hint">{{ b.hint }}</span>
              </li>
            </ul>
          </div>

          <div class="sec">
            <h3>Next departures</h3>
            <ul v-if="upcoming.length" class="upl">
              <li v-for="s in upcoming" :key="s.id">🚉 {{ s.name }} <b>+{{ s.xp }} XP</b></li>
            </ul>
            <p v-else class="muted">End of the line — the whole railway is yours! 🏆</p>
          </div>

          <div class="sec sec-danger">
            <template v-if="!confirming">
              <button class="rst" type="button" @click="confirming = true">Restart the journey…</button>
            </template>
            <template v-else>
              <p class="muted">Return the train to Intramuros Gate and erase all progress?</p>
              <div class="rrow">
                <button class="rst rst-yes" type="button" @click="confirming = false; $emit('reset')">Yes, restart</button>
                <button class="rst" type="button" @click="confirming = false">Keep riding</button>
              </div>
            </template>
          </div>
        </div>
      </section>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { RAIL_BADGES } from './railway.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  section: { type: String, default: 'progress' },
  chapters: { type: Array, required: true },
  earned: { type: Object, default: () => ({}) },
  upcoming: { type: Array, default: () => [] },
  percent: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  totalXp: { type: Number, default: 720 },
  levelInfo: { type: Object, required: true },
  streak: { type: Number, default: 0 },
  completedCount: { type: Number, default: 0 },
})
defineEmits(['close', 'jump', 'reset'])

const COLORS = ['#E8A33D', '#5BA3E8', '#6FBF5A', '#37D9C8']
const badges = RAIL_BADGES
const earnedCount = ref(0)
watch(() => props.earned, (e) => (earnedCount.value = Object.keys(e || {}).length), { immediate: true, deep: true })

const confirming = ref(false)
const bodyEl = ref(null)
const panelEl = ref(null)
const secProgress = ref(null)
const secChapters = ref(null)
const secBadges = ref(null)
let restoreFocusTo = null
watch(
  () => [props.open, props.section],
  async ([open], [wasOpen] = []) => {
    if (!open) {
      confirming.value = false
      if (wasOpen) { restoreFocusTo?.focus?.(); restoreFocusTo = null }
      return
    }
    if (!wasOpen) restoreFocusTo = document.activeElement
    await nextTick()
    const target = { progress: secProgress, chapters: secChapters, badges: secBadges }[props.section]
    if (target?.value && bodyEl.value) bodyEl.value.scrollTop = target.value.offsetTop - 8
    panelEl.value?.focus()
  },
)
</script>

<style scoped>
.dpt-wrap { position: absolute; inset: 0; z-index: 20; }
.dpt-backdrop { position: absolute; inset: 0; background: rgba(6, 10, 18, 0.45); }
.dpt {
  position: absolute; top: 0; right: 0; bottom: 0; width: min(340px, 88vw);
  display: flex; flex-direction: column;
  background: rgba(15, 22, 30, 0.96);
  border-left: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(14px); color: #e9eff7;
  box-shadow: -14px 0 44px rgba(0, 0, 0, 0.45);
}
.dpt-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; }
.dpt-title { font-size: 15px; font-weight: 800; }
.dpt-x { background: none; border: 0; color: #9aa6b5; font-size: 15px; cursor: pointer; padding: 4px 6px; }
.dpt-x:hover, .dpt-x:focus-visible { color: #fff; }

.dpt-body { flex: 1; overflow-y: auto; padding: 0 16px 18px; display: flex; flex-direction: column; gap: 18px; }
.sec h3 { font-size: 12px; letter-spacing: 0.6px; text-transform: uppercase; color: #93a3b5; margin: 0 0 8px; display: flex; justify-content: space-between; align-items: baseline; }
.muted { color: #97a3b4; font-size: 12.5px; margin: 6px 0 0; line-height: 1.5; }

.bar { position: relative; height: 22px; border-radius: 11px; background: rgba(255, 255, 255, 0.08); overflow: hidden; }
.bar i { display: block; height: 100%; border-radius: 11px; background: linear-gradient(90deg, #E8A33D, #5BA3E8, #6FBF5A, #37D9C8); transition: width 0.6s ease; }
.bar b { position: absolute; right: 9px; top: 50%; transform: translateY(-50%); font-size: 12.5px; color: #fff; }

.chl { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.row {
  width: 100%; display: flex; align-items: center; gap: 10px; text-align: left;
  font: inherit; color: inherit; cursor: pointer;
  background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px; padding: 9px 11px;
}
.row:hover, .row:focus-visible { background: rgba(255, 255, 255, 0.1); }
.dot { width: 11px; height: 11px; border-radius: 50%; flex-shrink: 0; }
.main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.main b { font-size: 13.5px; font-weight: 800; }
.main small { font-size: 11px; color: #97a3b4; }
.count { font-size: 12.5px; font-weight: 800; color: #ffd86b; }

.bgrid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.bdg { display: flex; flex-direction: column; align-items: center; gap: 2px; text-align: center;
  background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 9px 5px; }
.bdg .ico { font-size: 21px; filter: grayscale(1) opacity(0.4); }
.bdg .nm { font-size: 10px; font-weight: 800; color: #aab6c5; line-height: 1.2; }
.bdg .hint { font-size: 8.6px; color: #97a3b4; line-height: 1.25; }
.bdg.got { background: rgba(255, 216, 107, 0.1); border-color: rgba(255, 216, 107, 0.4); }
.bdg.got .ico { filter: none; }
.bdg.got .nm { color: #ffd86b; }

.upl { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 13px; }
.upl b { color: #ffd86b; font-weight: 800; margin-left: 4px; }

.sec-danger { border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 14px; }
.rst { font: inherit; font-size: 12.5px; font-weight: 700; color: #c9d4e2; cursor: pointer;
  background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 9px; padding: 7px 12px; }
.rst:hover, .rst:focus-visible { background: rgba(255, 255, 255, 0.12); color: #fff; }
.rst-yes { color: #ff9a8a; border-color: rgba(255, 120, 100, 0.4); }
.rrow { display: flex; gap: 8px; margin-top: 8px; }

@media (max-width: 720px) {
  .dpt { top: auto; left: 0; right: 0; bottom: 0; width: 100%; max-height: 76vh;
    border-left: 0; border-top: 1px solid rgba(255, 255, 255, 0.16); border-radius: 18px 18px 0 0; }
}
.dpt-enter-active, .dpt-leave-active { transition: opacity 0.22s ease; }
.dpt-enter-active .dpt, .dpt-leave-active .dpt { transition: transform 0.26s cubic-bezier(0.32, 0.9, 0.4, 1); }
.dpt-enter-from, .dpt-leave-to { opacity: 0; }
.dpt-enter-from .dpt, .dpt-leave-to .dpt { transform: translateX(40px); }
@media (max-width: 720px) {
  .dpt-enter-from .dpt, .dpt-leave-to .dpt { transform: translateY(60px); }
}
</style>
