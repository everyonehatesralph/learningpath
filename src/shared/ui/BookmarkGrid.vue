<template>
  <div class="bg">
    <div v-if="items.length === 0" class="bg__empty">
      <div class="bg__empty-ico">🔖</div>
      <h3>No bookmarks here yet</h3>
      <p>Bookmarks you save to <b>{{ label }}</b> will show up in this space.</p>
    </div>

    <div v-else class="bg__grid">
      <a v-for="b in items" :key="b.collection + '-' + b.title" class="card" href="#" @click.prevent
         :style="{ '--accent': `hsl(${b.hue} 70% 56%)` }">
        <div class="card__top">
          <div class="card__fav" :style="{ background: `hsl(${b.hue} 65% 22%)`, color: `hsl(${b.hue} 80% 70%)` }">
            {{ b.title.charAt(0) }}
          </div>
          <span class="card__domain">{{ b.domain }}</span>
          <svg class="card__ext" viewBox="0 0 24 24"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>
        </div>
        <h3 class="card__title">{{ b.title }}</h3>
        <p class="card__desc">{{ b.desc }}</p>
        <div class="card__tags">
          <span v-for="t in b.tags" :key="t" class="card__tag">{{ t }}</span>
        </div>
      </a>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { BOOKMARKS } from '../data/bookmarks.js'
const props = defineProps({ collection: String, label: String })
const items = computed(() => BOOKMARKS.filter(b => b.collection === props.collection))
</script>

<style scoped>
.bg { height: 100%; overflow-y: auto; padding: 22px 24px 60px; }
.bg__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(248px, 1fr)); gap: 16px; max-width: 1100px; }

.card { display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 16px;
  background: var(--card-bg); border: 1px solid var(--card-brd); text-decoration: none;
  transition: transform .18s cubic-bezier(.22,1,.36,1), border-color .18s, box-shadow .18s; cursor: pointer; }
.card:hover { transform: translateY(-3px); border-color: var(--accent); box-shadow: 0 10px 28px rgba(0,0,0,.28); }

.card__top { display: flex; align-items: center; gap: 9px; }
.card__fav { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; font-weight: 800; font-size: 14px; }
.card__domain { font-size: 11.5px; color: var(--muted); font-weight: 700; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card__ext { width: 15px; height: 15px; fill: none; stroke: var(--muted); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; opacity: .7; }
.card__title { font-size: 15px; font-weight: 800; color: var(--fg); margin: 0; }
.card__desc { font-size: 12.5px; line-height: 1.5; color: var(--muted); margin: 0; flex: 1; }
.card__tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; }
.card__tag { font-size: 10.5px; font-weight: 700; color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent);
  border-radius: 999px; padding: 3px 9px; }

.bg__empty { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; color: var(--muted); text-align: center; }
.bg__empty-ico { font-size: 40px; opacity: .8; }
.bg__empty h3 { color: var(--fg); margin: 6px 0 0; }
.bg__empty p { font-size: 13px; margin: 0; }
</style>
