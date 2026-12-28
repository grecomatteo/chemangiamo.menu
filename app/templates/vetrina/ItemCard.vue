<script setup lang="ts">
import { formatPrice } from '#shared/price'
import type { MenuItem } from '#shared/types'
import ItemPhoto from './ItemPhoto.vue'

const { item } = defineProps<{ item: MenuItem, initial: string, eager?: boolean, compact?: boolean }>()
defineEmits<{ open: [] }>()

const price = computed(() => {
  if (!item.prices.length) return ''
  const lowest = formatPrice(Math.min(...item.prices.map(({ cents }) => cents)))
  return item.prices.length > 1 ? `da ${lowest}` : lowest
})
</script>

<template>
  <article class="card" :class="{ 'sold-out': item.soldOut, compact }">
    <ItemPhoto v-if="!compact" :item="item" :initial="initial" :eager="eager" sizes="(min-width: 1240px) 292px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw" />
    <div class="body">
      <h3><button type="button" aria-haspopup="dialog" @click="$emit('open')">{{ item.name }}</button></h3>
      <p v-if="item.description" class="description">{{ item.description }}</p>
      <p v-if="price || item.soldOut" class="price">
        <span>{{ price }}</span>
        <span v-if="item.soldOut" class="label">Esaurito</span>
      </p>
    </div>
  </article>
</template>

<style scoped>
.card { position: relative; display: flex; flex-direction: column; height: 100%; overflow: hidden; border-radius: 16px; background: var(--surface); box-shadow: 0 1px 3px rgb(0 0 0 / .12); transition: transform .15s ease-out; }
.card:active { transform: scale(.98); }
.card:has(:focus-visible) { outline: 2px solid var(--text); outline-offset: 2px; }
.body { display: flex; flex: 1; flex-direction: column; min-height: 108px; padding: 10px 12px; }
h3 { font-family: var(--font-heading); font-size: .9375rem; font-weight: 700; line-height: 1.3; letter-spacing: -.2px; text-transform: uppercase; hyphens: auto; overflow-wrap: anywhere; }
h3 button { text-align: left; text-transform: inherit; outline: none; }
/* Tutta la scheda è toccabile, ma per i lettori di schermo il titolo resta un titolo. */
h3 button::after { content: ''; position: absolute; inset: 0; }
.description { display: -webkit-box; overflow: hidden; margin-top: 3px; font-size: .75rem; line-height: 1.35; color: var(--muted); -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.price { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 8px; margin-top: auto; padding-top: 6px; font-size: 1.0625rem; font-weight: 700; line-height: 1.35; letter-spacing: -.3px; font-variant-numeric: tabular-nums; }
.compact .body { min-height: 76px; }
.label { font-size: .75rem; font-weight: 600; letter-spacing: 0; }
.sold-out :deep(img) { filter: grayscale(1); opacity: .55; }
.sold-out h3, .sold-out .price { color: var(--muted); }

/* Nelle schede più strette le parole lunghe, come "orecchiette", devono stare su una riga. */
@media (max-width: 374px) { h3 { font-size: .8125rem; } }
@media (min-width: 768px) {
  .body { min-height: 132px; padding: 12px 14px; }
  .compact .body { min-height: 84px; }
  .description { font-size: .8125rem; }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .card :deep(img) { transition: transform .35s ease-out; }
  .card:hover :deep(img) { transform: scale(1.04); }
}
</style>
