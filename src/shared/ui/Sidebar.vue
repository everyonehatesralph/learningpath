<template>
  <aside class="sb" :class="{ 'sb--collapsed': collapsed }" aria-label="Collections">
    <!-- BRAND -->
    <div class="sb__brand">
      <div class="sb__logo" aria-hidden="true">🍑</div>
      <div class="sb__id">
        <div class="sb__name">Peech</div>
        <div class="sb__tagline">Learning worlds</div>
      </div>
    </div>

    <nav class="sb__scroll">
      <div class="sb__label">Collections</div>
      <button
        v-for="c in collections" :key="c.id"
        class="sb__item" :class="{ 'sb__item--active': c.id === active }"
        :aria-current="c.id === active ? 'page' : undefined"
        @click="$emit('select', c.id)"
      >
        <span class="sb__ico" v-html="icon(c.icon)"></span>
        <span class="sb__txt">{{ c.name }}</span>
        <span v-if="c.tree" class="sb__pip" aria-hidden="true">●</span>
      </button>
    </nav>
  </aside>
</template>

<script setup>
import { COLLECTIONS } from '../data/bookmarks.js'

defineProps({ active: String, collapsed: Boolean })
defineEmits(['select'])
const collections = COLLECTIONS

const ICONS = {
  sprout: '<path d="M12 22V12"/><path d="M12 12C12 8 9 6 5 6c0 4 3 6 7 6Z"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6Z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1 2.5 3 6 3s6-2 6-3v-5"/>',
  atom: '<circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/>',
  design: '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
  layers: '<path d="m12 2 9.5 5-9.5 5L2.5 7 12 2Z"/><path d="m2.5 12 9.5 5 9.5-5"/><path d="m2.5 17 9.5 5 9.5-5"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/>',
  mountain: '<path d="M2 20 8.5 8l4 7 2.5-4L22 20Z"/><path d="m8.5 8 1.8 3.3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18"/>',
}
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`
}
</script>

<style scoped>
.sb {
  width: 230px; flex-shrink: 0; height: 100%;
  background: var(--shell-bg, #0d0f13);
  display: flex; flex-direction: column; color: var(--sb-item, #c9cdd6);
  transition: width .28s cubic-bezier(.22,1,.36,1), background .3s ease, color .3s ease;
  overflow: hidden;
}
.sb--collapsed { width: 0; }

/* brand */
.sb__brand { display: flex; align-items: center; gap: 11px; padding: 16px 16px 14px; }
.sb__logo { width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0; display: grid; place-items: center;
  font-size: 21px; background: linear-gradient(150deg, #ffd29a, #ff8a65); }
.sb__id { min-width: 0; }
.sb__name { font-weight: 800; font-size: 17px; color: var(--sb-fg, #f2f4f8); line-height: 1.1; }
.sb__tagline { font-size: 11.5px; font-weight: 700; color: var(--sb-label, #8b93a1); margin-top: 2px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* nav */
.sb__scroll { flex: 1; overflow-y: auto; padding: 6px 10px; }
.sb__label { font-size: 10px; letter-spacing: 1.4px; text-transform: uppercase; color: var(--sb-label, #5b626e);
  font-weight: 800; padding: 10px 8px 8px; }
.sb__item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 10px;
  background: none; border: 0; cursor: pointer; color: var(--sb-item, #c2c7d0); font-size: 13.5px; font-weight: 600; text-align: left;
  transition: background .15s ease, color .15s ease; }
.sb__item:hover { background: var(--sb-hover, rgba(255,255,255,.05)); color: var(--sb-fg, #eef1f6); }
.sb__item--active { background: var(--sb-active-bg, rgba(233,145,92,.16)); color: var(--sb-active-fg, #fff); }
.sb__ico { width: 17px; height: 17px; display: inline-flex; flex-shrink: 0; }
.sb__ico :deep(svg) { width: 17px; height: 17px; }
.sb__txt { flex: 1; }
.sb__pip { color: #34d399; font-size: 9px; }
</style>
