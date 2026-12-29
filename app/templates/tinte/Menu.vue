<script setup lang="ts">
import { PhCaretLeft, PhMagnifyingGlass } from '@phosphor-icons/vue'
import { fieldColors } from '#shared/palette'
import { formatPrice } from '#shared/price'
import type { MenuItem, PublicMenu } from '#shared/types'
import { buildBlocks, longestWord } from './blocks'
import DishField from './DishField.vue'
import './tinte.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const fields = computed(() => fieldColors(menu.theme))
const blocks = computed(() => buildBlocks(menu.sections, fields.value.length))
const field = (index: number) => ({ '--field': fields.value[index]!.background, '--ink': fields.value[index]!.text })

const BAR = 60
const nav = useTemplateRef('nav')
const { active, goTo } = useSectionNav(nav, () => blocks.value.map(({ section }) => section.id), () => BAR)

const searching = ref(false)
const detail = ref<MenuItem | null>(null)
</script>

<template>
  <div class="tinte page" :style="{ '--bar': `${BAR}px` }">
    <header class="tint" :style="field(0)">
      <NuxtLink to="/" class="home-link" aria-label="Torna alla copertina"><PhCaretLeft :size="24" weight="bold" aria-hidden="true" /></NuxtLink>
      <h1 class="display">{{ menu.restaurant.name }}</h1>
    </header>
    <div v-if="blocks.length" class="bar">
      <nav ref="nav" aria-label="Categorie del menu">
        <a
          v-for="{ section } in blocks" :key="section.id" :href="`#${section.id}`"
          :aria-current="section.id === active || undefined" @click.prevent="goTo(section.id)"
        >{{ section.name }}</a>
      </nav>
      <button type="button" aria-label="Cerca nel menu" @click="searching = true"><PhMagnifyingGlass :size="22" weight="bold" aria-hidden="true" /></button>
    </div>

    <main>
      <p v-if="!blocks.length" class="empty">Il menu è in preparazione.</p>
      <section v-for="({ section, dishes, rest }, place) in blocks" :id="section.id" :key="section.id" :class="{ duo: dishes.length === 1 && rest }">
        <div class="band">
          <h2 class="display" :style="{ '--letters': longestWord(section.name) }">{{ section.name }}</h2>
          <p v-if="section.description">{{ section.description }}</p>
        </div>
        <ul v-if="dishes.length" class="grid">
          <li v-for="({ item, field: color }, index) in dishes" :id="item.id" :key="item.id" class="tint cell" :style="field(color)">
            <DishField :item="item" :flip="index % 2 === 1" :eager="place === 0 && index < 2" @open="detail = item" />
          </li>
        </ul>
        <ul v-if="rest" class="tint list" :style="field(rest.field)">
          <li v-for="item in rest.items" :id="item.id" :key="item.id" :class="{ sold: item.soldOut }">
            <button type="button" aria-haspopup="dialog" @click="detail = item">
              <span class="name">{{ item.name }}</span>
              <span v-if="item.description" class="text">{{ item.description }}</span>
            </button>
            <b v-if="item.soldOut" class="price">Esaurito</b>
            <ul v-else-if="item.prices.length" class="price">
              <li v-for="price in item.prices" :key="price.label"><span v-if="price.label">{{ price.label }}</span> <b>{{ formatPrice(price.cents) }}</b></li>
            </ul>
          </li>
        </ul>
      </section>
    </main>

    <footer>
      <p v-if="menu.restaurant.coverChargeCents">Coperto {{ formatPrice(menu.restaurant.coverChargeCents) }}</p>
      <p v-if="menu.restaurant.note" class="note">{{ menu.restaurant.note }}</p>
      <p>Per allergie o intolleranze rivolgiti al personale prima di ordinare.</p>
    </footer>
    <MenuSignature :menu="menu" />

    <MenuSheet :open="!!detail" :title="detail?.name ?? ''" @close="detail = null"><MenuItemInfo v-if="detail" :item="detail" /></MenuSheet>
    <MenuIndex :open="searching" :sections="menu.sections" @close="searching = false" @pick="goTo" />
  </div>
</template>

<style scoped>
:global(html:has(.tinte dialog[open])) { overflow: hidden; }
.page { --edge: 20px; }
header { display: flex; align-items: center; gap: 4px; padding: max(8px, env(safe-area-inset-top)) var(--edge) 8px 6px; }
.home-link { display: grid; flex: none; place-items: center; width: 48px; height: 48px; }
h1 { min-width: 0; font-size: 1.75rem; line-height: 1.1; }
/* Barra e titoli delle sezioni usano i colori del locale al contrario: staccano da qualunque campo. */
.bar { position: sticky; top: 0; z-index: 3; display: flex; height: var(--bar); background: var(--text); color: var(--bg); }
.bar nav { position: relative; display: flex; flex: 1; gap: 22px; min-width: 0; overflow-x: auto; padding: 0 16px 0 var(--edge); scrollbar-width: none; }
.bar nav::-webkit-scrollbar { display: none; }
.bar nav a { flex: none; font-weight: 700; line-height: var(--bar); text-decoration: none; white-space: nowrap; }
.bar nav a[aria-current] { box-shadow: inset 0 -5px var(--accent); }
.bar button { display: grid; flex: none; place-items: center; width: 60px; background: var(--text); }
.bar :focus-visible { outline-offset: -5px; }

section, .cell, .list > li { scroll-margin-top: calc(var(--bar) - 1px); }
.band { padding: 34px var(--edge) 32px; background: var(--text); color: var(--bg); }
.band h2 { font-size: min(18vw, 5.5rem, 148vw / var(--letters)); }
.band p { max-width: 34ch; margin-top: 18px; font-size: 1.125rem; font-weight: 500; line-height: 1.35; }
.grid { display: grid; }
.cell { container-type: inline-size; }
.list { padding: 12px var(--edge) 28px; }
.list > li { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: flex-end; gap: 2px 18px; padding: 16px 0; border-top: 2px solid; }
.list > li:first-child { border-top: 0; }
.list button { flex: 1 1 170px; min-width: 0; text-align: left; }
.name { display: block; font-size: 1.375rem; font-weight: 800; line-height: 1.2; letter-spacing: -.01em; overflow-wrap: break-word; }
.text { display: block; margin-top: 3px; font-weight: 500; line-height: 1.35; }
.price { text-align: right; white-space: nowrap; }
b.price, .price b { font-size: 1.25rem; font-weight: 800; font-variant-numeric: tabular-nums; }
.sold .name, .sold .text { opacity: .7; }
.empty { padding: 96px var(--edge); text-align: center; }
footer { display: grid; gap: 8px; padding: 32px var(--edge); color: var(--muted); }
.note { white-space: pre-line; }

@media (min-width: 700px) {
  .page { --edge: 36px; --side: var(--edge); }
  header { padding-left: calc(var(--edge) - 14px); }
  .bar button { width: 94px; }
  .band { display: flex; flex-wrap: wrap; align-items: baseline; gap: 18px 48px; padding-block: 40px; }
  .band h2 { font-size: min(8vw, 5rem); }
  .band p { margin: 0; }
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; column-gap: 64px; padding-block: 24px 36px; }
  .list > li:nth-child(2) { border-top: 0; }
  /* Un piatto solo e il resto della categoria: fianco a fianco, invece di una fascia mezza vuota. */
  .duo { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .duo .band { grid-column: 1 / -1; }
  .duo .grid { grid-template-columns: minmax(0, 1fr); }
  .duo .cell.cell { grid-column: auto; }
  .duo .list { grid-template-columns: minmax(0, 1fr); align-content: center; }
  .duo .list > li:nth-child(2) { border-top: 2px solid; }
}
/* L'ultimo campo si allarga fino al bordo: nella griglia non restano buchi. */
@media (min-width: 700px) and (max-width: 1099.98px) {
  .cell:last-child:nth-child(odd) { grid-column: 1 / -1; }
}
@media (min-width: 1100px) {
  .grid { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .cell { grid-column: span 2; }
  .cell:nth-last-child(2):nth-child(3n + 1), .cell:last-child:nth-child(3n + 2) { grid-column: span 3; }
  .cell:last-child:nth-child(3n + 1) { grid-column: 1 / -1; }
}
</style>
