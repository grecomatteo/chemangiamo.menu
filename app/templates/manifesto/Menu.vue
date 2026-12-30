<script setup lang="ts">
import { PhCaretLeft, PhMagnifyingGlass, PhPlus } from '@phosphor-icons/vue'
import { ALLERGENS, TAGS } from '#shared/allergens'
import { formatPrice } from '#shared/price'
import type { MenuItem, PublicMenu } from '#shared/types'
import DuoPhoto from './DuoPhoto.vue'
import { posterLines } from './poster'
import './manifesto.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const sections = computed(() => menu.sections.filter(({ items }) => items.length).map(section => ({ section, lines: posterLines(section.name, menu.theme.fonts.heading) })))
const single = ({ prices }: MenuItem) => prices.length === 1 && !prices[0]!.label

const nav = useTemplateRef('nav')
const { active, goTo } = useSectionNav(nav, () => sections.value.map(({ section }) => section.id), () => 0)

const opened = ref(new Set<string>())
function toggle(id: string) {
  if (!opened.value.delete(id)) opened.value.add(id)
}
const searching = ref(false)
/** Chi ha cercato un piatto lo trova già aperto. */
function pick(id: string) {
  opened.value.add(id)
  goTo(id)
}
</script>

<template>
  <div class="manifesto page">
    <header>
      <NuxtLink to="/" class="home-link"><PhCaretLeft :size="20" weight="bold" aria-hidden="true" /><h1>{{ menu.restaurant.name }}</h1></NuxtLink>
      <p v-if="sections.length">Tocca un nome e ti diciamo com’è fatto.</p>
    </header>
    <main>
      <p v-if="!sections.length" class="empty">Il menu è in preparazione.</p>
      <section v-for="({ section, lines }, i) in sections" :id="section.id" :key="section.id" class="block" :class="{ turned: i % 2 === 0 }">
        <div class="title">
          <h2 class="poster" :aria-label="section.name"><span v-for="(line, n) in lines" :key="n" :style="line.style">{{ line.text }}</span></h2>
          <p v-if="section.description">{{ section.description }}</p>
        </div>
        <ul class="dishes">
          <li v-for="item in section.items" :id="item.id" :key="item.id" :class="{ open: opened.has(item.id), sold: item.soldOut }">
            <button type="button" :aria-expanded="opened.has(item.id)" :aria-controls="`${item.id}-info`" @click="toggle(item.id)">
              <span class="row">
                <span class="name">{{ item.name }}</span>
                <span class="dots" :class="{ bare: !item.soldOut && !single(item) }" aria-hidden="true" />
                <b v-if="item.soldOut">Esaurito</b>
                <b v-else-if="single(item)">{{ formatPrice(item.prices[0]!.cents) }}</b>
                <PhPlus :size="18" weight="bold" aria-hidden="true" />
              </span>
              <span v-if="!item.soldOut && item.prices.length && !single(item)" class="prices">
                <span v-for="price in item.prices" :key="price.label">{{ price.label }} <b>{{ formatPrice(price.cents) }}</b></span>
              </span>
            </button>
            <div :id="`${item.id}-info`" class="info"><div>
              <DuoPhoto v-if="item.photo" class="photo" :photo="item.photo" :theme="menu.theme" sizes="(min-width: 900px) 45vw, 100vw" />
              <p v-if="item.description">{{ item.description }}</p>
              <p v-if="item.tags.length">{{ item.tags.map(tag => TAGS[tag]).join(', ') }}</p>
              <p class="allergens">{{ item.allergens?.length ? `Allergeni: ${item.allergens.map(key => ALLERGENS[key].toLowerCase()).join(', ')}.`
                : item.allergens ? 'Nessuno dei 14 allergeni da indicare per legge.' : 'Allergeni non ancora indicati: chiedi al personale.' }}</p>
            </div></div>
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

    <div v-if="sections.length" class="bar block turned">
      <nav ref="nav" aria-label="Categorie del menu">
        <a v-for="{ section } in sections" :key="section.id" :href="`#${section.id}`" :aria-current="section.id === active || undefined" @click.prevent="goTo(section.id)">{{ section.name }}</a>
      </nav>
      <button type="button" aria-label="Cerca nel menu" @click="searching = true"><PhMagnifyingGlass :size="22" weight="bold" aria-hidden="true" /></button>
    </div>
    <MenuIndex :open="searching" :sections="menu.sections" @close="searching = false" @pick="pick" />
  </div>
</template>

<style scoped>
:global(html:has(.manifesto dialog[open])) { overflow: hidden; }
.page { --edge: 20px; --measure: calc(100cqw - 2 * var(--edge)); --bar: 58px; --under: env(safe-area-inset-bottom, 0px); container-type: inline-size; padding-bottom: calc(var(--bar) + var(--under)); }
header { padding: max(8px, env(safe-area-inset-top)) var(--edge) 28px; }
.home-link { display: inline-flex; align-items: center; gap: 6px; min-height: 48px; margin-left: -5px; text-decoration: none; }
h1 { font-size: 1.125rem; font-weight: 700; }
header p { max-width: 14ch; margin-top: 44px; font-size: 2.25rem; font-weight: 700; line-height: 1.1; text-wrap: balance; }

section { padding: 40px var(--edge) 48px; }
.title p { max-width: 34ch; margin-top: 16px; font-weight: 500; line-height: 1.35; }
.dishes { margin-top: 28px; }
.dishes > li { scroll-margin-top: 24px; }
.dishes button { display: block; width: 100%; padding: 13px 0; font-size: 1.4375rem; font-weight: 700; line-height: 1.2; text-align: left; }
.row { display: flex; align-items: baseline; gap: 10px; }
.name { min-width: 0; overflow-wrap: anywhere; hyphens: auto; hyphenate-limit-chars: 8; }
.dots { flex: 1 0 12px; height: .3em; background: radial-gradient(circle, currentColor 1.4px, transparent 1.9px) 0 100% / 8px 5px repeat-x; }
.dots.bare { background: none; }
.dishes b { font-weight: 700; font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }
.dishes svg { flex: none; align-self: flex-start; margin-top: .3em; transition: rotate .25s cubic-bezier(.2, .8, .2, 1); }
.open svg { rotate: 45deg; }
.prices { display: flex; flex-wrap: wrap; gap: 2px 18px; margin-top: 2px; font-size: 1.125rem; font-weight: 500; }
.sold button { opacity: .6; }
/* Si apre con la sua altezza vera, senza misurarla. Chiuso è nascosto anche a chi usa un lettore di schermo. */
.info { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .28s cubic-bezier(.2, .8, .2, 1), visibility .28s; }
.info > div { overflow: hidden; line-height: 1.4; }
.info p { max-width: 44ch; font-weight: 500; }
.info p + p { margin-top: 4px; }
.info > div > :last-child { padding-bottom: 20px; }
.open .info { grid-template-rows: 1fr; visibility: visible; }
.allergens { opacity: .85; }
.photo { height: min(62cqw, 340px); margin: 4px 0 14px; }

.empty { padding: 96px var(--edge); }
footer { display: grid; gap: 6px; padding: 36px var(--edge) 20px; font-weight: 500; line-height: 1.4; }
.note { white-space: pre-line; }

.bar { position: fixed; z-index: 3; inset: auto 0 0; display: flex; padding-bottom: var(--under); border-top: 2px solid var(--ink); }
.bar nav { position: relative; display: flex; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.bar nav::-webkit-scrollbar { display: none; }
.bar nav a { flex: 1 0 auto; padding: 0 12px; font-weight: 700; line-height: var(--bar); text-align: center; text-decoration: none; white-space: nowrap; }
.bar nav a[aria-current] { background: var(--ink); color: var(--paper); }
.bar button { display: grid; flex: none; place-items: center; width: 58px; border-left: 2px solid; }
.bar :focus-visible { outline-offset: -5px; }

@media (max-width: 350px) { .dishes button { font-size: 1.25rem; } }
@media (min-width: 900px) {
  /* Il titolo resta fermo a sinistra mentre i piatti scorrono a destra. */
  .page { --edge: 48px; --measure: 44cqw; --tallest: 24cqw; }
  header { display: flex; align-items: flex-start; justify-content: space-between; padding-bottom: 72px; }
  header p { margin-top: 8px; font-size: 3rem; }
  section { display: grid; grid-template-columns: var(--measure) minmax(0, 1fr); gap: 0 calc(12cqw - 48px); min-height: 62svh; padding-block: 72px; }
  .title { position: sticky; top: 56px; align-self: start; }
  .title p { margin-top: 24px; font-size: 1.375rem; }
  .dishes { margin-top: 0; }
  .dishes button { font-size: 1.75rem; }
  .prices { font-size: 1.25rem; }
  .bar { padding-inline: 32px 0; }
  .bar nav a { flex: none; padding: 0 28px; }
}
@media (prefers-reduced-motion: reduce) { .info, .dishes svg { transition: none; } }
</style>
