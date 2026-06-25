<template>
  <!--
    Expedition drawer — the "data on demand" half of the HUD design. Desktop:
    right-side panel. Narrow/portrait: bottom sheet. Sections stack; opening
    with a section name scrolls to it.
  -->
  <Transition name="drw">
    <div v-if="open" class="drw-wrap" @keydown.esc.stop="$emit('close')">
      <div class="drw-backdrop" @click="$emit('close')"></div>
      <section ref="drwEl" class="drw" role="dialog" aria-modal="true" aria-label="Expedition panel" tabindex="-1">
        <header class="drw-head">
          <span class="drw-title">🏔️ Expedition</span>
          <button class="drw-x" type="button" aria-label="Close panel" @click="$emit('close')">✕</button>
        </header>

        <div ref="bodyEl" class="drw-body">
          <!-- overall progress -->
          <div ref="secProgress" class="sec">
            <h3>Mount Apo progress</h3>
            <div class="mbar" role="img" :aria-label="`${percent}% of the expedition complete`">
              <svg viewBox="0 0 200 46" class="mbar-svg">
                <path d="M0,44 L46,18 L78,30 L112,6 L150,26 L200,12 L200,46 L0,46 Z" fill="rgba(255,255,255,.12)" />
                <clipPath id="exp-drw-clip"><rect x="0" y="0" :width="percent * 2" height="46" /></clipPath>
                <path d="M0,44 L46,18 L78,30 L112,6 L150,26 L200,12 L200,46 L0,46 Z" fill="#7cc78f" clip-path="url(#exp-drw-clip)" />
              </svg>
              <b>{{ percent }}%</b>
            </div>
            <p class="muted">⚡ {{ xp.toLocaleString() }} / {{ totalXp.toLocaleString() }} XP · Level {{ levelInfo.level }} · 🔥 {{ streak }}-day streak</p>
          </div>

          <!-- chapters -->
          <div ref="secChapters" class="sec">
            <h3>Chapters</h3>
            <ul class="chl">
              <li v-for="(ch, ci) in chapters" :key="ch.id">
                <button type="button" class="chl-row" @click="$emit('jump', ci)"
                        :aria-label="`Go to ${ch.name}, ${ch.done} of ${ch.total} tasks done${locked(ci) ? ', locked' : ''}`">
                  <span class="chl-status">{{ ch.complete ? '✅' : locked(ci) ? '🔒' : '🥾' }}</span>
                  <span class="chl-main">
                    <b>{{ ch.name }}</b>
                    <small>{{ ch.tagline }}</small>
                  </span>
                  <span class="chl-count">{{ ch.done }}/{{ ch.total }}</span>
                </button>
              </li>
            </ul>
          </div>

          <!-- badges -->
          <div ref="secBadges" class="sec">
            <h3>Badges <small class="muted">{{ earnedCount }}/{{ badges.length }}</small></h3>
            <ul class="bgrid">
              <li v-for="b in badges" :key="b.id" class="bdg" :class="{ got: !!earned[b.id] }"
                  :title="earned[b.id] ? `${b.name} — earned ${fmtDay(earned[b.id])}` : `${b.name} — ${b.hint}`">
                <span class="bdg-ico" aria-hidden="true">{{ b.icon }}</span>
                <span class="bdg-name">{{ b.name }}</span>
                <span class="bdg-hint">{{ earned[b.id] ? fmtDay(earned[b.id]) : b.hint }}</span>
              </li>
            </ul>
          </div>

          <!-- upcoming -->
          <div class="sec">
            <h3>Up next</h3>
            <ul v-if="upcoming.length" class="upl">
              <li v-for="t in upcoming" :key="t.id">
                <span aria-hidden="true">{{ emoji(t.type) }}</span> {{ t.name }} <b>+{{ t.xp }} XP</b>
              </li>
            </ul>
            <p v-else class="muted">Nothing left — you conquered Mount Apo! 🏆</p>
          </div>

          <!-- reset -->
          <div class="sec sec-danger">
            <template v-if="!confirming">
              <button class="rst" type="button" @click="confirming = true">Restart expedition…</button>
            </template>
            <template v-else>
              <p class="muted">Erase all progress and start from the trailhead?</p>
              <div class="rst-row">
                <button class="rst rst-yes" type="button" @click="doReset">Yes, restart</button>
                <button class="rst" type="button" @click="confirming = false">Keep climbing</button>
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
import { BADGES, TASK_EMOJI } from '../../data/expedition.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  section: { type: String, default: 'progress' },   // progress | chapters | badges
  chapters: { type: Array, required: true },         // chapterProgress rows
  earned: { type: Object, default: () => ({}) },     // badgeId → ISO date
  upcoming: { type: Array, default: () => [] },
  percent: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  totalXp: { type: Number, default: 720 },
  levelInfo: { type: Object, required: true },
  streak: { type: Number, default: 0 },
  completedCount: { type: Number, default: 0 },
})
const emit = defineEmits(['close', 'jump', 'reset'])

const badges = BADGES
const emoji = (type) => TASK_EMOJI[type] || '📍'
const locked = (ci) => props.completedCount < ci * 5
const earnedCount = ref(0)
watch(
  () => props.earned,
  (e) => (earnedCount.value = Object.keys(e || {}).length),
  { immediate: true, deep: true },
)
const fmtDay = (iso) => {
  try { return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) } catch { return '' }
}

const confirming = ref(false)
function doReset() {
  confirming.value = false
  emit('reset')
}

// scroll to the requested section + manage focus whenever the drawer opens
const bodyEl = ref(null)
const drwEl = ref(null)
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
    drwEl.value?.focus()
  },
)
</script>

<style scoped>
.drw-wrap { position: absolute; inset: 0; z-index: 20; }
.drw-backdrop { position: absolute; inset: 0; background: rgba(6, 12, 5, 0.45); }

.drw {
  position: absolute; top: 0; right: 0; bottom: 0; width: min(340px, 88vw);
  display: flex; flex-direction: column;
  background: rgba(15, 22, 30, 0.96);
  border-left: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(14px);
  color: #e9eff7;
  box-shadow: -14px 0 44px rgba(0, 0, 0, 0.45);
}
.drw-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; }
.drw-title { font-size: 15px; font-weight: 800; }
.drw-x { background: none; border: 0; color: #9aa6b5; font-size: 15px; cursor: pointer; padding: 4px 6px; }
.drw-x:hover, .drw-x:focus-visible { color: #fff; }

.drw-body { flex: 1; overflow-y: auto; padding: 0 16px 18px; display: flex; flex-direction: column; gap: 18px; }
.sec h3 { font-size: 12px; letter-spacing: 0.6px; text-transform: uppercase; color: #93a3b5; margin: 0 0 8px; display: flex; justify-content: space-between; align-items: baseline; }
.muted { color: #93a3b5; font-size: 12.5px; margin: 6px 0 0; line-height: 1.5; }

.mbar { position: relative; }
.mbar-svg { width: 100%; display: block; border-radius: 10px; background: rgba(255, 255, 255, 0.05); }
.mbar b { position: absolute; right: 8px; bottom: 6px; font-size: 15px; color: #c9f2d2; }

.chl { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.chl-row {
  width: 100%; display: flex; align-items: center; gap: 10px; text-align: left;
  font: inherit; color: inherit; cursor: pointer;
  background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px; padding: 9px 11px;
}
.chl-row:hover, .chl-row:focus-visible { background: rgba(255, 255, 255, 0.1); }
.chl-status { font-size: 16px; }
.chl-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.chl-main b { font-size: 13.5px; font-weight: 800; }
.chl-main small { font-size: 11px; color: #93a3b5; }
.chl-count { font-size: 12.5px; font-weight: 800; color: #ffd86b; }

.bgrid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.bdg {
  display: flex; flex-direction: column; align-items: center; gap: 2px; text-align: center;
  background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px; padding: 9px 5px;
}
.bdg-ico { font-size: 21px; filter: grayscale(1) opacity(0.4); }
.bdg-name { font-size: 10px; font-weight: 800; color: #aab6c5; line-height: 1.2; }
.bdg-hint { font-size: 8.6px; color: #97a3b4; line-height: 1.25; }
.bdg.got { background: rgba(255, 216, 107, 0.1); border-color: rgba(255, 216, 107, 0.4); box-shadow: 0 0 14px rgba(255, 216, 107, 0.12); }
.bdg.got .bdg-ico { filter: none; }
.bdg.got .bdg-name { color: #ffd86b; }
.bdg.got .bdg-hint { color: #b9a566; }

.upl { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 13px; }
.upl b { color: #ffd86b; font-weight: 800; margin-left: 4px; }

.sec-danger { border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 14px; }
.rst {
  font: inherit; font-size: 12.5px; font-weight: 700; color: #c9d4e2; cursor: pointer;
  background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 9px; padding: 7px 12px;
}
.rst:hover, .rst:focus-visible { background: rgba(255, 255, 255, 0.12); color: #fff; }
.rst-yes { color: #ff9a8a; border-color: rgba(255, 120, 100, 0.4); }
.rst-yes:hover, .rst-yes:focus-visible { background: rgba(255, 90, 70, 0.18); color: #ffb4a8; }
.rst-row { display: flex; gap: 8px; margin-top: 8px; }

/* bottom sheet on narrow screens */
@media (max-width: 720px) {
  .drw {
    top: auto; left: 0; right: 0; bottom: 0; width: 100%; max-height: 76vh;
    border-left: 0; border-top: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 18px 18px 0 0;
  }
  .drw-head::before {
    content: ''; position: absolute; top: 7px; left: 50%; transform: translateX(-50%);
    width: 44px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.3);
  }
}

/* slide transitions */
.drw-enter-active, .drw-leave-active { transition: opacity 0.22s ease; }
.drw-enter-active .drw, .drw-leave-active .drw { transition: transform 0.26s cubic-bezier(0.32, 0.9, 0.4, 1); }
.drw-enter-from, .drw-leave-to { opacity: 0; }
.drw-enter-from .drw, .drw-leave-to .drw { transform: translateX(40px); }
@media (max-width: 720px) {
  .drw-enter-from .drw, .drw-leave-to .drw { transform: translateY(60px); }
}
</style>
