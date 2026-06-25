<template>
  <!--
    Floating glass HUD — four chips over the scene, dark glass so they stay
    readable over any sky phase. Desktop: full chips. Portrait/narrow: compact
    icons + numbers, chapter card collapses to a centred pill.
  -->
  <div class="hud" aria-label="Expedition status">
    <!-- profile · level -->
    <button class="chip chip-profile" type="button" @click="$emit('open-drawer', 'progress')" aria-label="Open expedition panel — profile and progress">
      <span class="avatar">
        <svg class="lvlring" viewBox="0 0 36 36" aria-hidden="true">
          <circle class="lr-bg" cx="18" cy="18" r="15.5" />
          <circle class="lr-fg" cx="18" cy="18" r="15.5" :style="{ strokeDashoffset: 97.4 - 97.4 * levelFrac }" />
        </svg>
        <span class="face">🧑‍🎓</span>
      </span>
      <span class="ptxt">
        <b class="pname">Explorer</b>
        <small>Lv {{ levelInfo.level }}</small>
      </span>
    </button>

    <!-- xp + streak -->
    <button class="chip chip-stats" type="button" @click="$emit('open-drawer', 'badges')" aria-label="Open expedition panel — XP, streak and badges">
      <span class="stat">⚡ <b>{{ xp.toLocaleString() }}</b><small class="xp-lbl">XP</small></span>
      <span class="sep" aria-hidden="true"></span>
      <span class="stat" :class="{ lit: streakDoneToday }">🔥 <b>{{ streak }}</b><small v-if="streakDoneToday" class="tick">✓</small></span>
    </button>

    <!-- current chapter card -->
    <button v-if="chapter" class="chip chip-chapter" type="button" @click="$emit('open-drawer', 'chapters')" :aria-label="`Open expedition panel — ${chapter.name}, ${chapter.done} of ${chapter.total} tasks done`">
      <span class="ch-name">{{ chapter.name }}</span>
      <span class="ch-dots" aria-hidden="true">
        <i v-for="d in chapter.total" :key="d" :class="{ on: d <= chapter.done }"></i>
      </span>
      <span v-if="nextTask" class="ch-next">Next: {{ emoji(nextTask.type) }} {{ nextTask.name }} · +{{ nextTask.xp }} XP</span>
      <span class="ch-cheer">{{ cheer }}</span>
    </button>

    <!-- overview toggle -->
    <button class="chip chip-overview" type="button" :aria-pressed="overview" @click="$emit('toggle-overview')"
            :aria-label="overview ? 'Return to the trail' : 'Show the whole mountain'">
      🔭 <span class="ov-lbl">{{ overview ? 'Back to trail' : 'Overview' }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { TASK_EMOJI } from '../../data/expedition.js'

const props = defineProps({
  xp: { type: Number, default: 0 },
  levelInfo: { type: Object, required: true },     // { level, into, span }
  streak: { type: Number, default: 0 },
  streakDoneToday: { type: Boolean, default: false },
  chapter: { type: Object, default: null },         // current chapterProgress row
  nextTask: { type: Object, default: null },
  overview: { type: Boolean, default: false },
})
defineEmits(['open-drawer', 'toggle-overview'])

const emoji = (type) => TASK_EMOJI[type] || '📍'
const levelFrac = computed(() => Math.min(1, props.levelInfo.into / Math.max(1, props.levelInfo.span)))

const cheer = computed(() => {
  if (!props.nextTask) return 'Expedition complete! 🏆'
  const done = props.chapter?.done ?? 0
  if (done === 4) return 'Raise the banner! 🚩'
  if (done === 3) return 'Set up camp! ⛺'
  const toCamp = 3 - done
  return `${toCamp} task${toCamp === 1 ? '' : 's'} to camp! ⛺`
})
</script>

<style scoped>
.hud { position: absolute; inset: 0; pointer-events: none; z-index: 8; }

.chip {
  pointer-events: auto;
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font: inherit;
  color: #f2f6fb;
  background: rgba(13, 20, 28, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 999px;
  padding: 7px 14px;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 18px rgba(5, 14, 4, 0.35);
  transition: transform 0.15s ease, background 0.15s ease;
}
.chip:hover { background: rgba(22, 32, 44, 0.88); transform: translateY(-1px); }
.chip:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }

.chip-profile { top: 12px; left: 12px; }
.avatar { position: relative; width: 34px; height: 34px; display: grid; place-items: center; }
.lvlring { position: absolute; inset: 0; transform: rotate(-90deg); }
.lr-bg { fill: none; stroke: rgba(255, 255, 255, 0.18); stroke-width: 3.4; }
.lr-fg { fill: none; stroke: #ffd86b; stroke-width: 3.4; stroke-linecap: round; stroke-dasharray: 97.4; transition: stroke-dashoffset 0.6s ease; }
.face { font-size: 17px; }
.ptxt { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.15; }
.ptxt b { font-size: 13.5px; font-weight: 800; }
.ptxt small { font-size: 11px; color: #ffd86b; font-weight: 700; }

.chip-stats { top: 12px; right: 12px; font-weight: 800; font-size: 14px; }
.chip-stats .stat { display: inline-flex; align-items: baseline; gap: 4px; }
.chip-stats .xp-lbl { font-size: 10.5px; color: #b9c6d6; }
.chip-stats .tick { font-size: 10.5px; color: #80ed99; font-weight: 800; }
.chip-stats .stat.lit { text-shadow: 0 0 12px rgba(255, 150, 40, 0.6); }
.sep { width: 1px; height: 16px; background: rgba(255, 255, 255, 0.22); }

.chip-chapter {
  left: 12px; bottom: 12px;
  flex-direction: column; align-items: flex-start; gap: 3px;
  border-radius: 18px; padding: 11px 16px; max-width: min(330px, 70vw); text-align: left;
}
.ch-name { font-size: 14.5px; font-weight: 800; }
.ch-dots { display: inline-flex; gap: 5px; margin: 2px 0; }
.ch-dots i { width: 9px; height: 9px; border-radius: 50%; background: rgba(255, 255, 255, 0.22); border: 1px solid rgba(255, 255, 255, 0.3); }
.ch-dots i.on { background: #ffd86b; border-color: #ffd86b; }
.ch-next { font-size: 12px; color: #d7e2ee; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.ch-cheer { font-size: 11.5px; color: #9fe8b5; font-weight: 700; }

.chip-overview { right: 12px; bottom: 72px; font-weight: 800; font-size: 13.5px; }

/* compact HUD on narrow screens */
@media (max-width: 720px) {
  .pname, .xp-lbl, .ov-lbl, .ch-next { display: none; }
  .chip { padding: 6px 11px; gap: 6px; }
  .chip-chapter { left: 50%; bottom: 10px; transform: translateX(-50%); align-items: center; padding: 8px 14px; border-radius: 999px; }
  .chip-chapter:hover { transform: translateX(-50%) translateY(-1px); }
  .ch-name { font-size: 12.5px; }
  .ch-cheer { display: none; }
  .chip-overview { bottom: 64px; }
}
</style>
