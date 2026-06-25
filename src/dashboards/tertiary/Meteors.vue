<template>
  <!--
    Meteors — occasional shooting stars for the Tertiary galaxy. Sparse + random
    (one every ~7–20s, with a rare little shower), drawn behind the planet path so
    they read as distant. Each streak is one GPU-animated element (Web Animations
    API) that removes itself when it finishes. Honors prefers-reduced-motion.
  -->
  <div ref="root" class="meteors" aria-hidden="true"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const root = ref(null)
let timer = 0
let stopped = false
const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function spawn() {
  const host = root.value
  if (!host) return
  const W = host.clientWidth || window.innerWidth
  const H = host.clientHeight || window.innerHeight
  const r = Math.random
  const downRight = r() < 0.5
  const ang = downRight ? 28 + r() * 22 : 152 - r() * 22   // degrees (always heading downward)
  const rad = (ang * Math.PI) / 180
  const travel = (W + H) * (0.5 + r() * 0.45)
  const x0 = downRight ? r() * W * 0.55 - W * 0.12 : W * 0.57 + r() * W * 0.55
  const y0 = -H * 0.08 + r() * H * 0.18
  const x1 = x0 + Math.cos(rad) * travel
  const y1 = y0 + Math.sin(rad) * travel
  const len = 90 + r() * 130
  const dur = 750 + r() * 700
  const warm = r() < 0.22                                  // rare Apricot meteor (the brand accent)

  const m = document.createElement('div')
  m.className = warm ? 'meteor warm' : 'meteor'
  m.style.setProperty('--len', len.toFixed(0) + 'px')
  m.style.opacity = '0'
  m.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`
  host.appendChild(m)
  m.animate(
    [
      { transform: `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 0.95, offset: 0.72 },
      { transform: `translate(${x1.toFixed(1)}px, ${y1.toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`, opacity: 0 },
    ],
    { duration: dur, easing: 'cubic-bezier(0.33, 0, 0.4, 1)', fill: 'forwards' },
  ).onfinish = () => m.remove()
}

function fire() {
  if (document.hidden) return
  spawn()
  if (Math.random() < 0.18) {                              // occasional little shower
    const extra = 1 + Math.floor(Math.random() * 2)
    for (let i = 1; i <= extra; i++) window.setTimeout(spawn, i * (140 + Math.random() * 160))
  }
}

function scheduleNext() {
  if (stopped) return
  timer = window.setTimeout(() => { fire(); scheduleNext() }, 7000 + Math.random() * 13000)
}

onMounted(() => {
  if (reduce) return                                       // respect reduced-motion: no meteors
  timer = window.setTimeout(() => { fire(); scheduleNext() }, 2500 + Math.random() * 3000)
})
onBeforeUnmount(() => { stopped = true; clearTimeout(timer) })
</script>

<style scoped>
.meteors { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 1; }
.meteor { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform, opacity; }
/* the tail — bright at the head end, fading out behind */
.meteor::before {
  content: ''; position: absolute; right: 0; top: -1px;
  width: var(--len, 140px); height: 2px; border-radius: 2px;
  background: linear-gradient(270deg, rgba(255, 255, 255, 0.95) 0%, rgba(198, 222, 255, 0.5) 28%, rgba(198, 222, 255, 0) 100%);
}
/* the bright head */
.meteor::after {
  content: ''; position: absolute; right: -1px; top: -2px;
  width: 4px; height: 4px; border-radius: 50%; background: #ffffff;
  box-shadow: 0 0 7px 2px rgba(190, 216, 255, 0.7);
}
.meteor.warm::before { background: linear-gradient(270deg, rgba(255, 236, 210, 0.95) 0%, rgba(233, 145, 92, 0.5) 28%, rgba(233, 145, 92, 0) 100%); }
.meteor.warm::after { box-shadow: 0 0 7px 2px rgba(242, 168, 106, 0.75); }
</style>
