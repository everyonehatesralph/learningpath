<template>
  <div class="sq-shell" :class="[effectiveDark ? 'sq-dark' : 'sq-light', { 'sq-collapsed': collapsed }]">
    <!-- SIDEBAR (restored Square UI) -->
    <Sidebar :active="activeCollection" :collapsed="collapsed" @select="selectCollection" />

    <!-- MAIN -->
    <div class="sq-main">
      <div class="sq-card">
      <!-- HEADER (restored) -->
      <div class="sq-topbar">
        <button class="sq-iconbtn" @click="collapsed = !collapsed" aria-label="Toggle sidebar">
          <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg>
        </button>
        <h1 class="sq-title">{{ activeLabel }}</h1>
        <div class="sq-spacer"></div>
        <div class="sq-theme">
          <button class="sq-iconbtn" @click="themeOpen = !themeOpen" aria-haspopup="menu" :aria-expanded="themeOpen" aria-label="Theme">
            <span class="sq-theme-cur" v-html="themeIcon(themeMode)"></span>
          </button>
          <div v-if="themeOpen" class="sq-theme-backdrop" @click="themeOpen = false"></div>
          <Transition name="tmenu">
            <div v-if="themeOpen" class="sq-theme-menu" role="menu">
              <button
                v-for="o in THEME_MODES" :key="o.id"
                class="sq-theme-opt" :class="{ 'is-on': themeMode === o.id }"
                role="menuitemradio" :aria-checked="themeMode === o.id"
                @click="setTheme(o.id)"
              >
                <span class="ico" v-html="themeIcon(o.id)"></span>
                <span class="lbl">{{ o.label }}</span>
                <svg v-if="themeMode === o.id" class="chk" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>
              </button>
              <div class="sq-theme-sep" role="separator"></div>
              <button
                class="sq-theme-opt" :class="{ 'is-on': lite }"
                role="menuitemcheckbox" :aria-checked="lite" @click="toggleLite()"
              >
                <span class="ico" v-html="liteIconSvg"></span>
                <span class="lbl">Lite mode<small>faster on older devices</small></span>
                <svg v-if="lite" class="chk" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>
              </button>
            </div>
          </Transition>
        </div>
      </div>

      <!-- CONTENT (bookmark contents area) -->
      <div class="sq-content">
        <!-- The interactive peach-tree world lives INSIDE the content panel -->
        <div v-if="treeActive" class="tree-stage">
          <WorldMap :preview-hour="heavenHour" />
        </div>

        <!-- Tertiary = an interactive galaxy dashboard with the Earth → Moon path.
             Background depth: nebula backdrop (behind stars) + live space phenomena
             — comet, asteroids, satellite, supernova (above stars, below the path).
             Nodes/planets/rocket (TertiaryPath) stay untouched. -->
        <div v-else-if="activeCollection === 'tertiary'" class="galaxy-stage">
          <CosmosBackdrop />
          <Galaxy v-bind="design.tertiary" />
          <Meteors />
          <CosmosEvents />
          <TertiaryPath />
          <DesignPanel mode="tertiary" />
        </div>

        <!-- Grade 7-9 = the Floating Islands journey over the lively animated sky -->
        <div v-else-if="activeCollection === 'grade-7-9'" class="islands-stage">
          <HeavenBackground :preview-hour="heavenHour" smoke />
          <SkyIslandsMap />
        </div>

        <!-- Optional Design 4 = the Mount Apo Expedition twin, over the live sky -->
        <div v-else-if="activeCollection === 'optional-design-4'" class="route-stage-wrap">
          <HeavenBackground timezone="Asia/Manila" :preview-hour="heavenHour" />
          <ExpeditionDashboard :preview-hour="heavenHour" />
        </div>

        <!-- Optional Design 2 = The Manila Railway Adventure (paints its own phase-accurate sky) -->
        <div v-else-if="activeCollection === 'optional-design-2'" class="route-stage-wrap">
          <RailwayDashboard :preview-hour="heavenHour" />
        </div>

        <!-- Grade 10-12 = "The Living Line" top-down metro (snake-train through the uniform nodes) -->
        <div v-else-if="activeCollection === 'grade-10-12'" class="metro-stage">
          <MetroMap :preview-hour="heavenHour" />
        </div>

        <!-- Optional Design = blank (swapped out to Grade 7-9) -->
        <div v-else-if="activeCollection === 'optional-design'" class="route-stage-wrap"></div>

        <!-- Optional Design 3 = a deep-space cosmos hero (distinct blue-violet galaxy) -->
        <div v-else-if="activeCollection === 'optional-design-3'" class="galaxy-stage">
          <Galaxy v-bind="design.cosmos" />
          <DesignPanel mode="cosmos" />
        </div>

        <!-- Optional Design 5 = frozen, independent copy of OD2's atmosphere
             (own component + anchors5 + design.atmosphere5) so redesigning OD2 leaves it intact -->
        <div v-else-if="activeCollection === 'optional-design-5'" class="atmos-stage">
          <AtmosphereLayers5 />
          <DesignPanel mode="atmosphere5" />
        </div>

        <!-- Bookmark cards for every other collection -->
        <BookmarkGrid v-else :collection="activeCollection" :label="activeLabel" />
      </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount, defineAsyncComponent } from 'vue'
import { useSkyTime } from './shared/heaven/useSkyTime'
import { usePerformance } from './shared/composables/usePerformance.js'
import { COLLECTIONS, SECONDARY } from './shared/data/bookmarks.js'
import WorldMap from './dashboards/grade-4-6/WorldMap.vue'
import LoadingRing from './shared/ui/LoadingRing.vue'
import Sidebar from './shared/ui/Sidebar.vue'
import BookmarkGrid from './shared/ui/BookmarkGrid.vue'
import DesignPanel from './shared/ui/DesignPanel.vue'
import Meteors from './dashboards/tertiary/Meteors.vue'
import SkyIslandsMap from './dashboards/grade-7-9/SkyIslandsMap.vue'
import { design } from './shared/composables/useDesignSettings.js'

// Heavy views are lazy-loaded (code-split) → their JS only downloads + runs when
// the collection is opened, cutting initial load + memory on low-end devices.
// A loading ring shows while the chunk arrives.
const Galaxy = defineAsyncComponent({ loader: () => import('./shared/Galaxy.vue'), loadingComponent: LoadingRing, delay: 120 })
const CosmosBackdrop = defineAsyncComponent(() => import('./dashboards/tertiary/CosmosBackdrop.vue'))
const CosmosEvents = defineAsyncComponent(() => import('./dashboards/tertiary/CosmosEvents.vue'))
const TertiaryPath = defineAsyncComponent(() => import('./dashboards/tertiary/TertiaryPath.vue'))
const HeavenBackground = defineAsyncComponent({ loader: () => import('./shared/heaven/HeavenBackground.vue'), loadingComponent: LoadingRing, delay: 120 })
const MetroMap = defineAsyncComponent({ loader: () => import('./dashboards/grade-10-12/MetroMap.vue'), loadingComponent: LoadingRing, delay: 120 })
const AtmosphereLayers5 = defineAsyncComponent({ loader: () => import('./dashboards/optional-design-5/AtmosphereLayers5.vue'), loadingComponent: LoadingRing, delay: 120 })
const ExpeditionDashboard = defineAsyncComponent({ loader: () => import('./dashboards/optional-design-4/ExpeditionDashboard.vue'), loadingComponent: LoadingRing, delay: 120 })
const RailwayDashboard = defineAsyncComponent({ loader: () => import('./dashboards/optional-design-2/RailwayDashboard.vue'), loadingComponent: LoadingRing, delay: 120 })

const { fractionalHour: localHour } = useSkyTime() // the user's own local clock
// "Live" theme is dark while the sun is down locally (sunrise ~5.5, sunset ~18.75)
const liveIsNight = computed(() => { const h = localHour.value; return h < 5.5 || h >= 18.75 })
const { lite, toggleLite } = usePerformance() // "Lite mode" — scale effects down on low-end devices
const liteIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/></svg>'

// ── Dev/QA deep-link hook ────────────────────────────────────────────────
// `?view=<collection>&theme=<light|dark|system|live>` opens that dashboard /
// theme directly (e.g. ?view=grade-7-9&theme=dark). Both are validated against
// the real lists and have NO effect when the params are absent — so normal use
// is unchanged; this just lets the app be opened/screenshotted in any state.
const devQuery = (() => {
  try { return Object.fromEntries(new URLSearchParams(window.location.search)) } catch { return {} }
})()
const VIEW_IDS = new Set([...COLLECTIONS, ...SECONDARY].map((c) => c.id))
const THEME_IDS = new Set(['light', 'dark', 'system', 'live'])

// ── Square UI shell state ───────────────────────────────────────────────
const activeCollection = ref(VIEW_IDS.has(devQuery.view) ? devQuery.view : 'grade-4-6')
// In portrait (phone/tablet upright), start with the sidebar collapsed so the
// dashboard fills the screen.
const collapsed = ref(typeof window !== 'undefined' && window.matchMedia('(orientation: portrait)').matches)
const treeActive = computed(() => activeCollection.value === 'grade-4-6')

// Both galaxies (Tertiary + Grade 10-12 cosmos) read their props from the live
// design store (useDesignSettings), so the DesignPanel can retune + persist them.

// ── Theme: light | dark | system | live (live follows the user's local day/night) ──
const THEME_MODES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
  { id: 'live', label: 'Live' },
]
const THEME_ICONS = {
  light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  dark: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
  system: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  live: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18"/>',
}
const themeIcon = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${THEME_ICONS[id] || ''}</svg>`

let savedTheme = 'dark'
try { savedTheme = localStorage.getItem('peech.theme') || 'dark' } catch {}
const themeMode = ref(THEME_IDS.has(devQuery.theme) ? devQuery.theme : savedTheme)
const themeOpen = ref(false)
watch(themeMode, (v) => { try { localStorage.setItem('peech.theme', v) } catch {} })
function setTheme(id) { themeMode.value = id; themeOpen.value = false }

const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null
const systemDark = ref(mq ? mq.matches : true)
const onMq = (e) => { systemDark.value = e.matches }
mq?.addEventListener?.('change', onMq)
onBeforeUnmount(() => mq?.removeEventListener?.('change', onMq))

const effectiveDark = computed(() => {
  switch (themeMode.value) {
    case 'light': return false
    case 'dark': return true
    case 'system': return systemDark.value
    case 'live': return liveIsNight.value // user's local time → their day/night
    default: return true
  }
})

// Grade 7-9 Cartoon Heaven follows the same theme toggle, so the user has options:
//  Light → bright day · Dark → night · System → OS preference · Live → real local-time cycle
const heavenHour = computed(() => {
  switch (themeMode.value) {
    case 'light': return 12               // noon — vibrant day
    case 'dark': return 23                // deep night (moon, stars, aurora-eligible)
    case 'system': return systemDark.value ? 23 : 12
    case 'live': return null              // real local time → full auto day/night cycle
    default: return null
  }
})
const activeLabel = computed(() => {
  const all = [...COLLECTIONS, ...SECONDARY]
  return all.find(c => c.id === activeCollection.value)?.name ?? 'Bookmarks'
})
function selectCollection(id) { activeCollection.value = id }
</script>

<style scoped>
/* ── Shell ── */
.sq-shell {
  display: flex; height: 100%; width: 100%; background: var(--shell-bg);
  transition: background .3s ease;
  --shell-bg: #0d0f13; --content-bg: #0b0e13; --topbar-bg: #0e1117; --topbar-brd: rgba(255,255,255,.06);
  --card-bg: #14171d; --card-brd: rgba(255,255,255,.08); --fg: #eef1f6; --muted: #8b93a1; --chrome: #e8ebf2;
  --sb-fg: #f2f4f8; --sb-label: #5b626e; --sb-item: #c2c7d0; --sb-hover: rgba(255,255,255,.05);
  --sb-active-bg: rgba(233,145,92,.16); --sb-active-fg: #ffffff; --sb-avatar: #1c2230;
}
.sq-shell.sq-light {
  --shell-bg: #e9edf3; --content-bg: #f5f7fb; --topbar-bg: #ffffff; --topbar-brd: rgba(0,0,0,.07);
  --card-bg: #ffffff; --card-brd: rgba(0,0,0,.08); --fg: #1a1d24; --muted: #6b7280; --chrome: #1a1d24;
  --sb-fg: #1a1d24; --sb-label: #98a0ac; --sb-item: #454b56; --sb-hover: rgba(0,0,0,.05);
  --sb-active-bg: rgba(233,145,92,.14); --sb-active-fg: #9a4a1e; --sb-avatar: #e3e7ef;
}

/* main = padded area; the dashboard lives in a rounded floating card */
.sq-main { flex: 1; min-width: 0; display: flex; padding: 12px 12px 12px 0; transition: padding-left .28s cubic-bezier(.22,1,.36,1); }
/* when the sidebar is collapsed, give the card a left margin too */
.sq-shell.sq-collapsed .sq-main { padding-left: 12px; }
.sq-card {
  flex: 1; min-width: 0; display: flex; flex-direction: column;
  background: var(--content-bg); border: 1px solid var(--card-brd);
  border-radius: 18px; overflow: hidden; box-shadow: 0 10px 34px rgba(0,0,0,.30);
}

.sq-topbar {
  height: 52px; flex-shrink: 0; display: flex; align-items: center; gap: 12px; padding: 0 14px;
  background: var(--topbar-bg); border-bottom: 1px solid var(--topbar-brd);
}
.sq-title { font-size: 15px; font-weight: 800; color: var(--chrome); margin: 0; }
.sq-spacer { flex: 1; }
.sq-iconbtn { width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center; cursor: pointer;
  background: transparent; border: 0; color: var(--chrome); }
.sq-iconbtn:hover { background: color-mix(in srgb, var(--chrome) 12%, transparent); }
.sq-iconbtn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

/* Theme menu (Light / Dark / System / Live) */
.sq-theme { position: relative; }
.sq-theme-cur { display: inline-flex; }
.sq-theme-cur :deep(svg) { width: 18px; height: 18px; }
.sq-theme-backdrop { position: fixed; inset: 0; z-index: 60; }
.sq-theme-menu {
  position: absolute; right: 0; top: calc(100% + 8px); z-index: 61; min-width: 170px;
  background: var(--card-bg); border: 1px solid var(--card-brd); border-radius: 12px;
  box-shadow: 0 14px 36px rgba(0,0,0,.32); padding: 6px; display: flex; flex-direction: column; gap: 2px;
}
.sq-theme-opt {
  display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 8px;
  background: none; border: 0; cursor: pointer; color: var(--fg); font-size: 13px; font-weight: 600; text-align: left;
}
.sq-theme-opt:hover { background: color-mix(in srgb, var(--chrome) 10%, transparent); }
.sq-theme-opt.is-on { color: #2f9e5e; }
.sq-theme-opt .ico { width: 16px; height: 16px; display: inline-flex; color: var(--muted); }
.sq-theme-opt.is-on .ico { color: #2f9e5e; }
.sq-theme-opt .ico :deep(svg) { width: 16px; height: 16px; }
.sq-theme-opt .lbl { flex: 1; }
.sq-theme-opt .chk { width: 15px; height: 15px; fill: none; stroke: #2f9e5e; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.tmenu-enter-active, .tmenu-leave-active { transition: opacity .14s ease, transform .14s ease; }
.tmenu-enter-from, .tmenu-leave-to { opacity: 0; transform: translateY(-6px) scale(.98); }

.sq-content { flex: 1; min-height: 0; position: relative; }

/* ── Galaxy stage (Tertiary dashboard) ── */
.galaxy-stage { position: relative; width: 100%; height: 100%; overflow: hidden; background: #05060a; }

/* ── Heaven stage (Grade 7-9 dashboard) — animated cartoon sky ── */
.heaven-stage { position: relative; width: 100%; height: 100%; overflow: hidden; background: #0b0e13; }

/* ── Atmosphere stage (Optional Design dashboard) — fills the panel, the
   space-coloured backdrop blends with any letterboxing around the 16/9 hero ── */
.atmos-stage { position: relative; width: 100%; height: 100%; overflow: hidden; background: #0c1421;
  container-type: size; /* the atmosphere sizes everything by HEIGHT (cqh) so widening the panel doesn't zoom it */ }

/* ── Route to Success infographic stage (Grade 7-9) ── */
.route-stage-wrap { position: relative; width: 100%; height: 100%; overflow: hidden; }

/* ── Metro / Subway stage (Optional Design 2) ── */
.metro-stage { position: relative; width: 100%; height: 100%; overflow: hidden; }

/* ── Floating Islands stage (Grade 7-9) ── */
.islands-stage { position: relative; width: 100%; height: 100%; overflow: hidden; }

/* ── Lite-mode toggle in the theme menu ── */
.sq-theme-sep { height: 1px; margin: 6px 10px; background: var(--card-brd); }
.sq-theme-opt .lbl small { display: block; font-size: 10.5px; font-weight: 600; color: var(--muted); margin-top: 1px; line-height: 1.2; }

/* ── Tree stage: holds the interactive peach-tree world map ── */
.tree-stage {
  position: relative; width: 100%; height: 100%; overflow: hidden;
  transform: translateZ(0);
}

@media (max-width: 720px) {
  .sq-title { font-size: 14px; }
}

/* ── Portrait (phone or tablet upright): full-bleed the dashboard so it fills the
   screen. Landscape / desktop is unaffected. ── */
@media (orientation: portrait) {
  .sq-main,
  .sq-shell.sq-collapsed .sq-main { padding: 0; }
  .sq-card { border-radius: 0; border-width: 0; box-shadow: none; }
}
</style>
