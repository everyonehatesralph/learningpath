<template>
  <div class="dpanel">
    <!-- Floating toggle -->
    <button
      class="dpanel__fab"
      type="button"
      :aria-expanded="open"
      aria-label="Design settings"
      @click="open = !open"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
        <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
        <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
        <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
      </svg>
    </button>

    <!-- Control sheet -->
    <div v-if="open" class="dpanel__sheet" role="dialog" aria-label="Design settings">
      <div class="dpanel__head">
        <span class="dpanel__title">{{ title }}</span>
        <button class="dpanel__reset" type="button" @click="reset">Reset</button>
        <button class="dpanel__x" type="button" aria-label="Close" @click="open = false">✕</button>
      </div>

      <div class="dpanel__body">
        <!-- ── Galaxy modes (Tertiary + Grade 10-12) ── -->
        <template v-if="isGalaxy">
          <label v-for="c in GALAXY_SLIDERS" :key="c.key" class="dctl">
            <span class="dctl__lbl">{{ c.label }}<b>{{ fmt(design[mode][c.key]) }}</b></span>
            <input type="range" :min="c.min" :max="c.max" :step="c.step" v-model.number="design[mode][c.key]" />
          </label>
          <label v-for="t in GALAXY_TOGGLES" :key="t.key" class="dctl dctl--row">
            <span class="dctl__lbl">{{ t.label }}</span>
            <input type="checkbox" v-model="design[mode][t.key]" />
          </label>
        </template>

        <!-- ── Grade 7-9 "Route to Success" (Mount Apo) ── -->
        <template v-else-if="mode === 'route'">
          <label v-for="c in ROUTE_COLORS" :key="c.key" class="dctl dctl--row">
            <span class="dctl__lbl">{{ c.label }}</span>
            <input type="color" v-model="design.route[c.key]" />
          </label>
        </template>

        <!-- ── Grade 7-9 Mount Apo Expedition (day palette; night derives from the sky) ── -->
        <template v-else-if="mode === 'expedition'">
          <div class="dctl__lbl dctl__lbl--head">Day palette (night is mixed automatically)</div>
          <label v-for="c in EXPEDITION_COLORS" :key="c.key" class="dctl dctl--row">
            <span class="dctl__lbl">{{ c.label }}</span>
            <input type="color" v-model="design.expedition[c.key]" />
          </label>
        </template>

        <!-- ── Optional Design 2 (atmosphere) + Optional Design 5 (atmosphere5) ── -->
        <template v-else>
          <div class="dctl__lbl dctl__lbl--head">Band colours (inner → outer)</div>
          <div class="dswatches">
            <label v-for="(bc, i) in design[atmoKey].bandColors" :key="i" class="dsw">
              <input type="color" v-model="design[atmoKey].bandColors[i]" />
              <span>{{ bandNames[i] }}</span>
            </label>
          </div>
          <label v-for="c in ATMO_COLORS" :key="c.key" class="dctl dctl--row">
            <span class="dctl__lbl">{{ c.label }}</span>
            <input type="color" v-model="design[atmoKey][c.key]" />
          </label>
          <label v-for="s in ATMO_SLIDERS" :key="s.key" class="dctl">
            <span class="dctl__lbl">{{ s.label }}<b>{{ fmt(design[atmoKey][s.key]) }}</b></span>
            <input type="range" :min="s.min" :max="s.max" :step="s.step" v-model.number="design[atmoKey][s.key]" />
          </label>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { design, resetCosmos, resetTertiary, resetAtmosphere, resetAtmosphere5, resetRoute, resetExpedition } from '../composables/useDesignSettings.js'
import { LABELS } from '../data/atmosphereAnchors.js'

const props = defineProps({ mode: { type: String, default: 'cosmos' } }) // 'cosmos' | 'tertiary' | 'route' | 'expedition' | 'atmosphere' | 'atmosphere5'
const open = ref(false)
const bandNames = LABELS.map((l) => l.text)

const isGalaxy = computed(() => props.mode === 'cosmos' || props.mode === 'tertiary')
// atmosphere panel serves both OD2 (atmosphere) and OD5 (atmosphere5) stores
const atmoKey = computed(() => (props.mode === 'atmosphere5' ? 'atmosphere5' : 'atmosphere'))
const title = computed(() => ({
  cosmos: 'Cosmos design', tertiary: 'Galaxy design', route: 'Route design', expedition: 'Expedition design',
}[props.mode] || 'Atmosphere design'))

const ROUTE_COLORS = [
  { key: 'ridgeFar', label: 'Ridge far' }, { key: 'ridgeNear', label: 'Ridge near' },
  { key: 'forestLight', label: 'Forest light' }, { key: 'forestMid', label: 'Forest mid' },
  { key: 'forestShadow', label: 'Forest shadow' }, { key: 'forestDeep', label: 'Forest deep' },
  { key: 'rockLight', label: 'Rock light' }, { key: 'rockMid', label: 'Rock mid' }, { key: 'rockShadow', label: 'Rock shadow' },
  { key: 'trail', label: 'Trail' }, { key: 'node', label: 'Nodes' },
]

const EXPEDITION_COLORS = [
  { key: 'skyHaze', label: 'Sky haze' },
  { key: 'ridgeFar', label: 'Ridge far' }, { key: 'ridgeNear', label: 'Ridge near' },
  { key: 'forestHi', label: 'Forest light' }, { key: 'forestMid', label: 'Forest mid' },
  { key: 'forestLo', label: 'Forest shadow' }, { key: 'forestDeep', label: 'Forest deep' },
  { key: 'canopy', label: 'Canopy' },
  { key: 'rockHi', label: 'Rock light' }, { key: 'rockMid', label: 'Rock mid' }, { key: 'rockLo', label: 'Rock shadow' },
  { key: 'trailBed', label: 'Trail bed' }, { key: 'trailDash', label: 'Trail dashes' },
  { key: 'water', label: 'Water' }, { key: 'waterFoam', label: 'Foam' },
  { key: 'glow', label: 'Glow' },
]

const GALAXY_SLIDERS = [
  { key: 'density', label: 'Density', min: 0.2, max: 3, step: 0.05 },
  { key: 'hueShift', label: 'Hue', min: 0, max: 360, step: 1 },
  { key: 'saturation', label: 'Saturation', min: 0, max: 1, step: 0.02 },
  { key: 'glowIntensity', label: 'Glow', min: 0, max: 1, step: 0.02 },
  { key: 'twinkleIntensity', label: 'Twinkle', min: 0, max: 1, step: 0.02 },
  { key: 'starSpeed', label: 'Star speed', min: 0, max: 1.5, step: 0.02 },
  { key: 'rotationSpeed', label: 'Rotation', min: 0, max: 0.3, step: 0.005 },
  { key: 'speed', label: 'Anim speed', min: 0, max: 2, step: 0.05 },
  { key: 'repulsionStrength', label: 'Repulsion', min: 0, max: 2, step: 0.05 },
]
const GALAXY_TOGGLES = [
  { key: 'mouseInteraction', label: 'Mouse interaction' },
  { key: 'mouseRepulsion', label: 'Mouse repulsion' },
]
const ATMO_COLORS = [
  { key: 'spaceColor', label: 'Space' },
  { key: 'labelColor', label: 'Labels' },
  { key: 'nodeColor', label: 'Node number' },
]
const ATMO_SLIDERS = [
  { key: 'earthSize', label: 'Earth size', min: 10, max: 60, step: 1 },
  { key: 'nodeSize', label: 'Node size', min: 3, max: 12, step: 0.5 },
]

const fmt = (v) => (typeof v === 'number' ? (Number.isInteger(v) ? v : v.toFixed(2)) : v)
function reset() {
  if (props.mode === 'cosmos') resetCosmos()
  else if (props.mode === 'tertiary') resetTertiary()
  else if (props.mode === 'route') resetRoute()
  else if (props.mode === 'expedition') resetExpedition()
  else if (props.mode === 'atmosphere5') resetAtmosphere5()
  else resetAtmosphere()
}
</script>

<style scoped>
.dpanel { position: absolute; right: 16px; bottom: 16px; z-index: 30; }

.dpanel__fab {
  width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(18, 22, 30, 0.72); color: #dfe6f2; backdrop-filter: blur(8px);
  display: grid; place-items: center; cursor: pointer; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
  transition: background .18s ease, transform .18s ease, border-color .18s ease;
}
.dpanel__fab:hover { background: rgba(30, 36, 48, 0.9); border-color: rgba(255, 255, 255, 0.3); transform: translateY(-1px); }
.dpanel__fab svg { width: 20px; height: 20px; }

.dpanel__sheet {
  position: absolute; right: 0; bottom: 56px; width: 260px; max-height: 70vh; overflow-y: auto;
  background: rgba(16, 19, 27, 0.92); border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 14px;
  backdrop-filter: blur(14px); box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5); color: #e7ecf5;
  padding: 12px 14px 14px;
}
.dpanel__head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.dpanel__title { font-size: 13px; font-weight: 800; flex: 1; }
.dpanel__reset {
  font-size: 11px; font-weight: 700; color: #9fb4d8; background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 7px; padding: 3px 8px; cursor: pointer;
}
.dpanel__reset:hover { color: #fff; background: rgba(255, 255, 255, 0.12); }
.dpanel__x { background: none; border: 0; color: #8b93a1; cursor: pointer; font-size: 13px; padding: 2px 4px; }
.dpanel__x:hover { color: #fff; }

.dpanel__body { display: flex; flex-direction: column; gap: 9px; }
.dctl { display: flex; flex-direction: column; gap: 5px; }
.dctl--row { flex-direction: row; align-items: center; justify-content: space-between; }
.dctl__lbl { font-size: 11.5px; font-weight: 600; color: #b7c0d0; display: flex; justify-content: space-between; }
.dctl__lbl b { color: #fff; font-weight: 700; font-variant-numeric: tabular-nums; }
.dctl__lbl--head { font-size: 11px; letter-spacing: .3px; text-transform: uppercase; color: #7d869a; margin-top: 2px; }

input[type='range'] { width: 100%; accent-color: #E9915C; height: 18px; cursor: pointer; }
input[type='checkbox'] { width: 16px; height: 16px; accent-color: #E9915C; cursor: pointer; }
input[type='color'] { width: 34px; height: 24px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 6px; background: none; cursor: pointer; }
.dtext { width: 100%; box-sizing: border-box; font: inherit; font-size: 12px; color: #e7ecf5;
  background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 7px;
  padding: 6px 8px; resize: vertical; }
.dtext:focus { outline: none; border-color: rgba(233, 145, 92, 0.7); }

.dswatches { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 8px; }
.dsw { display: flex; align-items: center; gap: 6px; font-size: 10.5px; color: #b7c0d0; }
.dsw span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
