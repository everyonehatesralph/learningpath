<template>
  <!--
    Viewport-level celebrations: queued badge toasts, the chapter banner, the
    summit completion card, and screen confetti. Node-local FX (xp float,
    burst at the landmark) live in MountainScene — this layer never scrolls.
  -->
  <div class="celebrate" aria-hidden="false">
    <!-- badge toast (one at a time) -->
    <Transition name="ctoast">
      <div v-if="toast" class="c-toast" role="status">
        <span class="c-toast-ico">{{ toast.icon }}</span>
        <span><b>Badge earned!</b><small>{{ toast.name }}</small></span>
      </div>
    </Transition>

    <!-- chapter banner -->
    <Transition name="cban">
      <div v-if="banner" class="c-banner" role="status">
        <span class="c-banner-flag">⛳</span>
        <b>{{ banner }} complete!</b>
      </div>
    </Transition>

    <!-- summit card -->
    <Transition name="ccard">
      <div v-if="summit" class="c-card-wrap" @keydown.esc.stop="summit = false">
        <div ref="cardEl" class="c-card" role="dialog" aria-modal="true" aria-label="Expedition complete" tabindex="-1">
          <div class="c-card-flag" aria-hidden="true">
            <svg viewBox="0 0 60 44" width="86">
              <line x1="4" y1="2" x2="4" y2="44" stroke="#4A4036" stroke-width="3.4" stroke-linecap="round" />
              <rect x="6" y="3" width="48" height="14" fill="#0038A8" />
              <rect x="6" y="17" width="48" height="14" fill="#CE1126" />
              <path d="M6,3 L26,17 L6,31 Z" fill="#FDFDFD" />
              <circle cx="14" cy="17" r="3.4" fill="#FCD116" />
            </svg>
          </div>
          <h2>Expedition complete!</h2>
          <p>You conquered Mount Apo — {{ xp.toLocaleString() }} XP, level {{ level }}, {{ badgeCount }} badges.</p>
          <div class="c-card-row">
            <button type="button" class="c-btn c-btn-light" @click="summit = false">Enjoy the view</button>
            <button type="button" class="c-btn" @click="restart">Restart expedition</button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- screen confetti -->
    <div v-if="confetti" class="c-confetti" aria-hidden="true">
      <i v-for="(p, i) in pieces" :key="i" :style="p"></i>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, nextTick, onBeforeUnmount } from 'vue'
import { useExpedition } from '../../composables/useExpedition.js'

const props = defineProps({ calm: { type: Boolean, default: false } })

const { lastEvent, xp, levelInfo, state, reset } = useExpedition()
const level = computed(() => levelInfo.value.level)
const badgeCount = computed(() => Object.keys(state.badges).length)

const toast = ref(null)
const banner = ref(null)
const summit = ref(false)
const cardEl = ref(null)
watch(summit, async (open) => {
  if (open) {
    await nextTick()
    cardEl.value?.focus()
  }
})
const confetti = ref(false)
const timers = new Set()
const later = (fn, ms) => {
  const t = window.setTimeout(() => { timers.delete(t); fn() }, ms)
  timers.add(t)
}

// badge toasts queue up so back-to-back unlocks each get their moment
const queue = []
let showing = false
function pump() {
  if (showing || !queue.length) return
  showing = true
  toast.value = queue.shift()
  later(() => {
    toast.value = null
    later(() => { showing = false; pump() }, 240)
  }, 2400)
}

const COLORS = ['#F9D03F', '#E8543F', '#6BCBFF', '#80ED99', '#F4A8C0']
const pieces = ref([])
function burst() {
  if (props.calm) return
  pieces.value = Array.from({ length: 22 }, (_, i) => ({
    left: Math.random() * 100 + '%',
    background: COLORS[i % COLORS.length],
    animationDelay: Math.random() * 0.35 + 's',
    animationDuration: 1.3 + Math.random() * 0.9 + 's',
    transform: `rotate(${Math.random() * 360}deg)`,
  }))
  confetti.value = true
  later(() => (confetti.value = false), 2600)
}

watch(lastEvent, (ev) => {
  if (!ev || ev.type !== 'complete') return
  for (const b of ev.newBadges) queue.push(b)
  pump()
  if (ev.summitDone) {
    later(() => { summit.value = true; burst() }, 850)
  } else if (ev.chapterDone) {
    banner.value = ev.chapter.name
    burst()
    later(() => (banner.value = null), 2800)
  }
})

function restart() {
  summit.value = false
  reset()
}

onBeforeUnmount(() => { for (const t of timers) window.clearTimeout(t) })
</script>

<style scoped>
.celebrate { position: absolute; inset: 0; pointer-events: none; z-index: 14; overflow: hidden; }

.c-toast {
  position: absolute; top: 64px; left: 50%; transform: translateX(-50%);
  display: flex; align-items: center; gap: 10px;
  background: rgba(20, 27, 16, 0.92); color: #ffe9b8;
  border: 1px solid rgba(255, 216, 107, 0.5); border-radius: 14px;
  padding: 9px 16px; box-shadow: 0 8px 26px rgba(0, 0, 0, 0.4);
}
.c-toast-ico { font-size: 24px; }
.c-toast b { display: block; font-size: 13px; }
.c-toast small { display: block; font-size: 12px; color: #ffd86b; }
.ctoast-enter-active, .ctoast-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.ctoast-enter-from, .ctoast-leave-to { opacity: 0; transform: translateX(-50%) translateY(-10px); }

.c-banner {
  position: absolute; top: 34%; left: 50%; transform: translate(-50%, -50%);
  display: flex; align-items: center; gap: 10px;
  font-size: 19px; color: #fff;
  background: rgba(16, 36, 14, 0.88); border: 2px solid rgba(150, 220, 130, 0.55);
  border-radius: 999px; padding: 12px 26px; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
}
.c-banner-flag { font-size: 24px; }
.cban-enter-active { transition: opacity 0.3s ease, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1); }
.cban-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.cban-enter-from { opacity: 0; transform: translate(-50%, -50%) scale(0.7); }
.cban-leave-to { opacity: 0; transform: translate(-50%, -60%); }

.c-card-wrap { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(8, 14, 6, 0.55); pointer-events: auto; }
.c-card {
  width: min(380px, 88vw); text-align: center;
  background: rgba(18, 26, 34, 0.97); color: #eef3fa;
  border: 1px solid rgba(255, 216, 107, 0.45); border-radius: 20px;
  padding: 24px 22px 20px; box-shadow: 0 22px 70px rgba(0, 0, 0, 0.55);
}
.c-card h2 { margin: 10px 0 6px; font-size: 22px; }
.c-card p { margin: 0 0 16px; font-size: 13.5px; color: #b9c6d6; line-height: 1.5; }
.c-btn {
  font: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer;
  color: #1c2a12; background: linear-gradient(#ffe9a3, #ffd86b);
  border: 0; border-bottom: 3px solid #c9a23c; border-radius: 12px; padding: 10px 16px;
}
.c-btn:active { transform: translateY(1px); border-bottom-width: 2px; }
.c-btn-light { background: rgba(255, 255, 255, 0.1); color: #dfe7f0; border-bottom-color: rgba(255, 255, 255, 0.18); }
.c-card-row { display: flex; gap: 10px; justify-content: center; }
.ccard-enter-active { transition: opacity 0.3s ease; }
.ccard-enter-active .c-card { transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1); }
.ccard-leave-active { transition: opacity 0.25s ease; }
.ccard-enter-from { opacity: 0; }
.ccard-enter-from .c-card { transform: scale(0.8) translateY(20px); }
.ccard-leave-to { opacity: 0; }

.c-confetti { position: absolute; inset: 0; }
.c-confetti i {
  position: absolute; top: -12px; width: 9px; height: 9px; border-radius: 2px;
  animation-name: cfall; animation-timing-function: ease-in; animation-fill-mode: both;
}
@keyframes cfall {
  from { transform: translateY(0) rotate(0deg); opacity: 1; }
  to { transform: translateY(105vh) rotate(540deg); opacity: 0.7; }
}
</style>
