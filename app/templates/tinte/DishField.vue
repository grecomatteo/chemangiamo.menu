<script setup lang="ts">
import { TAGS } from '#shared/allergens'
import { formatPrice } from '#shared/price'
import type { MenuItem } from '#shared/types'
import { longestWord } from './blocks'
import DishPhoto from './DishPhoto.vue'

/** Un piatto a tutto colore. Il prezzo unico sta nel bollo; se sono di più, uno per riga accanto alla foto. */
const { item } = defineProps<{ item: MenuItem, flip: boolean, eager?: boolean }>()
defineEmits<{ open: [] }>()
const single = computed(() => item.prices.length === 1 && !item.prices[0]!.label ? item.prices[0]! : null)
const size = computed(() => item.name.length > 48 ? 'longer' : item.name.length > 26 ? 'long' : '')
</script>

<template>
  <article class="dish" :class="[item.photo!.shape, { flip, sold: item.soldOut }]">
    <h3 class="display" :class="size" :style="{ '--letters': longestWord(item.name) }">
      <button type="button" aria-haspopup="dialog" @click="$emit('open')">{{ item.name }}</button>
    </h3>
    <div class="body">
      <DishPhoto class="photo" :photo="item.photo!" sizes="(min-width: 1100px) 28vw, (min-width: 700px) 40vw, 80vw" :eager="eager" />
      <div class="words">
        <p v-if="item.description" class="text">{{ item.description }}</p>
        <ul v-if="item.prices.length && !single" class="prices">
          <li v-for="price in item.prices" :key="price.label"><span>{{ price.label }}</span> <b>{{ formatPrice(price.cents) }}</b></li>
        </ul>
        <p v-if="item.tags.length" class="tags">{{ item.tags.map(tag => TAGS[tag]).join(', ') }}</p>
        <span class="more" aria-hidden="true">Allergeni</span>
      </div>
      <b v-if="item.soldOut" class="badge">Esaurito</b>
      <b v-else-if="single" class="badge">{{ formatPrice(single.cents) }}</b>
    </div>
  </article>
</template>

<style scoped>
/* Le misure seguono la larghezza del campo (--u è un centesimo), così il disegno è lo stesso da telefono e su tre colonne. */
.dish { --u: min(1cqw, 5.4px); --edge: max(5.5 * var(--u), var(--side, 0px)); --photo: calc(78 * var(--u)); --out: calc(-19.5 * var(--u) - var(--edge)); position: relative; display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding: calc(8 * var(--u)) var(--edge) calc(5.5 * var(--u)); }
.dish.ritaglio { --photo: calc(62 * var(--u)); --out: calc(-3.5 * var(--u) - var(--edge)); --stand: 0 100%; }
/* Un nome di più parole va a capo prima della foto; una parola sola può passarle sopra. */
h3 { position: relative; text-box: normal; z-index: 1; align-self: flex-start; min-width: min-content; max-width: calc(66 * var(--u)); font-size: min(calc(14.4 * var(--u)), calc(134 * var(--u)) / var(--letters)); }
h3.long { font-size: min(calc(11 * var(--u)), calc(134 * var(--u)) / var(--letters)); }
h3.longer { font-size: min(calc(8 * var(--u)), calc(134 * var(--u)) / var(--letters)); }
/* Si tocca tutto il campo, non solo il nome. */
h3 button { display: block; max-width: 100%; text-box: trim-both cap alphabetic; font: inherit; letter-spacing: inherit; text-align: inherit; text-wrap: inherit; overflow-wrap: inherit; }
h3 button::after { content: ''; position: absolute; inset: -100rem; }
.dish { overflow: clip; }
.body { position: relative; display: flex; align-items: flex-end; min-height: calc(62 * var(--u)); margin-top: calc(4 * var(--u)); }
.ritaglio .body { min-height: calc(56 * var(--u)); }
.photo { position: absolute; right: var(--out); bottom: calc(-10 * var(--u)); width: var(--photo); aspect-ratio: 1; }
.ritaglio .photo { bottom: calc(-1 * var(--u)); aspect-ratio: auto; height: calc(56 * var(--u)); }
.words { position: relative; width: calc(41 * var(--u) - var(--edge)); font-size: clamp(1rem, calc(4.4 * var(--u)), 1.1875rem); font-weight: 600; line-height: 1.3; }
.words > * + * { margin-top: 10px; }
.words p { overflow-wrap: break-word; }
/* Per intero nella scheda che si apre. */
.text { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 7; }
.tags { font-size: .9375rem; }
.prices { display: grid; gap: 6px; }
.prices span { display: block; font-size: .9375rem; }
.prices b { font-size: 1.375rem; font-weight: 800; line-height: 1.1; font-variant-numeric: tabular-nums; white-space: nowrap; }
.more { display: inline-block; font-size: .9375rem; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.badge { position: absolute; right: calc(-.5 * var(--u)); bottom: 0; display: grid; place-items: center; min-width: 84px; height: 84px; padding: 0 12px; border-radius: 42px; background: var(--ink); color: var(--field); font-size: 1.1875rem; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; }
/* Un piatto sì e uno no si guarda allo specchio. */
.flip h3, .flip .words { text-align: right; }
.flip h3 { align-self: flex-end; }
.flip .body { justify-content: flex-end; }
.flip .photo { right: auto; left: var(--out); }
.flip.ritaglio { --stand: 100% 100%; }
.flip .badge { right: auto; left: calc(-.5 * var(--u)); }
.sold .photo { filter: grayscale(1); opacity: .6; }
.sold .badge { font-size: 1rem; }
@media (max-width: 350px) { .badge { min-width: 76px; height: 76px; font-size: 1.0625rem; } }
</style>
