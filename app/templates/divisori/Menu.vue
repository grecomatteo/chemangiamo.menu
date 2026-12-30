<script setup lang="ts">
import { PhCaretLeft, PhMagnifyingGlass } from '@phosphor-icons/vue'
import { TAGS } from '#shared/allergens'
import { fitLines } from '#shared/lettering'
import { dividerColors } from '#shared/palette'
import { formatPrice } from '#shared/price'
import type { MenuItem, PublicMenu } from '#shared/types'
import SheetPhoto from './SheetPhoto.vue'
import './divisori.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const colors = computed(() => dividerColors(menu.theme))
const sheets = computed(() => menu.sections.filter(({ items }) => items.length).map((section, i) => {
  const { background, text } = colors.value[i % colors.value.length]!
  const { lines, widest } = fitLines(section.name, menu.theme.fonts.heading, { height: 0.5, max: 4 })
  return { section, lines, color: { '--sheet': background, '--ink': text }, size: { '--widest': widest } }
}))

const scroller = useTemplateRef('scroller')
const tabs = useTemplateRef('tabs')
const place = (id: string) => sheets.value.findIndex(({ section }) => section.id === id || section.items.some(item => item.id === id))
const { current, show, onScroll } = useSideScroll(scroller, '.sheet', place)
useActiveInView(tabs, () => current.value)

/** Dalla ricerca si arriva al foglio giusto, con il piatto già in vista. */
function goTo(id: string) {
  show(place(id))
  const row = document.getElementById(id)
  const sheet = row?.closest<HTMLElement>('.sheet')
  if (row && sheet && row !== sheet) sheet.scrollTop = row.getBoundingClientRect().top - sheet.getBoundingClientRect().top + sheet.scrollTop - 16
}
/** Toccando la linguetta già aperta si torna in cima al foglio. */
function pull(index: number) {
  if (index === current.value) scroller.value?.querySelectorAll('.sheet')[index]?.scrollTo({ top: 0, behavior: 'smooth' })
  else show(index)
}

const searching = ref(false)
const detail = ref<MenuItem | null>(null)
</script>

<template>
  <div class="divisori binder">
    <h1 class="unseen">{{ menu.restaurant.name }}</h1>
    <main v-if="sheets.length" ref="scroller" class="scroller" @scroll.passive="onScroll">
      <section v-for="({ section, lines, color, size }, i) in sheets" :id="section.id" :key="section.id" class="sheet" tabindex="0" :aria-label="section.name" :style="color">
        <header class="front sheet-color">
          <NuxtLink to="/" class="home-link"><PhCaretLeft :size="20" weight="bold" aria-hidden="true" /><span>{{ menu.restaurant.name }}</span></NuxtLink>
          <div class="title">
            <h2 class="display" :style="size"><span v-for="(line, n) in lines" :key="n">{{ `${line} ` }}</span></h2>
            <p v-if="section.description">{{ section.description }}</p>
          </div>
        </header>
        <div class="page">
          <ul class="dishes">
            <li v-for="(item, row) in section.items" :id="item.id" :key="item.id" :class="{ pictured: item.photo, sold: item.soldOut }">
              <div v-if="item.photo" class="photo"><SheetPhoto :photo="item.photo" sizes="(min-width: 1200px) 30vw, (min-width: 900px) 60vw, 100vw" :eager="Math.abs(i - current) < 2 && row < 3" /></div>
              <div class="row">
                <button type="button" aria-haspopup="dialog" @click="detail = item">
                  <span class="name">{{ item.name }}</span>
                  <span v-if="item.description" class="text">{{ item.description }}</span>
                  <span v-if="item.tags.length" class="tags">{{ item.tags.map(tag => TAGS[tag]).join(', ') }}</span>
                </button>
                <b v-if="item.soldOut" class="price">Esaurito</b>
                <ul v-else-if="item.prices.length" class="price">
                  <li v-for="price in item.prices" :key="price.label"><span v-if="price.label">{{ price.label }}</span> <b>{{ formatPrice(price.cents) }}</b></li>
                </ul>
              </div>
            </li>
          </ul>
          <footer>
            <p>Tocca un piatto per vedere gli allergeni. Per allergie o intolleranze rivolgiti al personale prima di ordinare.</p>
            <p v-if="menu.restaurant.coverChargeCents">Coperto {{ formatPrice(menu.restaurant.coverChargeCents) }}</p>
            <p v-if="menu.restaurant.note" class="note">{{ menu.restaurant.note }}</p>
          </footer>
          <MenuSignature :menu="menu" />
        </div>
      </section>
    </main>
    <main v-else class="empty"><p>Il menu è in preparazione.</p><NuxtLink to="/">Torna alla copertina</NuxtLink></main>

    <div v-if="sheets.length" class="tabs">
      <nav ref="tabs" aria-label="Categorie del menu">
        <a
          v-for="({ section, color }, i) in sheets" :key="section.id" class="sheet-color" :href="`#${section.id}`" :style="color"
          :aria-current="i === current || undefined" @click.prevent="pull(i)"
        ><span>{{ section.name }}</span></a>
      </nav>
      <button type="button" aria-label="Cerca nel menu" @click="searching = true"><PhMagnifyingGlass :size="22" weight="bold" aria-hidden="true" /></button>
    </div>

    <MenuSheet :open="!!detail" :title="detail?.name ?? ''" @close="detail = null"><MenuItemInfo v-if="detail" :item="detail" /></MenuSheet>
    <MenuIndex :open="searching" :sections="menu.sections" @close="searching = false" @pick="goTo" />
  </div>
</template>

<style scoped>
/* I fogli scorrono uno a uno, su e giù; di lato si cambia foglio. */
.binder { --edge: 22px; --tab: 54px; --lift: 20px; --under: env(safe-area-inset-bottom, 0px); position: relative; height: 100dvh; overflow: clip; container-type: size; }
.unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.scroller { display: flex; height: 100%; overflow: auto hidden; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; }
.scroller::-webkit-scrollbar { display: none; }
.sheet { flex: 0 0 100%; min-width: 0; height: 100%; overflow: clip auto; scroll-snap-align: center; scroll-snap-stop: always; scrollbar-width: none; }
.sheet::-webkit-scrollbar { display: none; }
.sheet:focus-visible { outline-offset: -4px; }
.front { display: flex; flex-direction: column; justify-content: space-between; gap: 28px; min-height: 36cqh; padding: max(6px, env(safe-area-inset-top)) var(--edge) 24px; }
.home-link { display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; min-height: 48px; margin-left: -6px; font-weight: 700; text-decoration: none; }
h2.display { font-size: min((100cqw - 2 * var(--edge)) / var(--widest), 23cqw, 24cqh); }
.title p { max-width: 32ch; margin-top: 12px; font-size: 1.125rem; font-weight: 500; line-height: 1.35; }

.page { display: flex; flex-direction: column; min-height: 64cqh; padding-bottom: calc(var(--tab) + var(--lift) + var(--under)); }
.photo { height: 56cqw; margin: 0 calc(var(--edge) * -1); }
.dishes { padding: 0 var(--edge); }
.dishes > li + li:not(.pictured) { border-top: 1.5px solid var(--line); }
.dishes > li { scroll-margin-top: 16px; }
.row { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px 20px; padding: 18px 0; }
.pictured .row { padding: 16px 0 24px; }
.row button { flex: 1 1 180px; min-width: 0; text-align: left; }
.name { display: block; font-family: var(--font-heading); font-size: 1.5625rem; font-weight: 700; line-height: 1.12; letter-spacing: -.01em; overflow-wrap: break-word; hyphens: auto; hyphenate-limit-chars: 14; }
.text { display: block; margin-top: 5px; line-height: 1.35; color: var(--muted); }
.tags { display: block; margin-top: 4px; font-size: .9375rem; color: var(--muted); }
.price { text-align: right; white-space: nowrap; }
.price span { font-size: .9375rem; color: var(--muted); }
b.price, .price b { font-size: 1.1875rem; font-weight: 700; line-height: 1.5; font-variant-numeric: lining-nums tabular-nums; }
.sold :is(.name, .text) { opacity: .6; }
.sold .photo { filter: grayscale(1); opacity: .6; }
footer { display: grid; gap: 6px; margin-top: auto; padding: 28px var(--edge) 20px; font-size: .9375rem; color: var(--muted); }
.note { white-space: pre-line; }
.empty { display: grid; gap: 20px; place-content: center; height: 100%; text-align: center; }

/* Le linguette. Quella del foglio aperto è più alta; tra una e l'altra si tocca il menu che c'è sotto. */
.tabs { position: absolute; z-index: 2; inset: auto 0 0; display: flex; align-items: flex-end; pointer-events: none; }
nav { position: relative; display: flex; flex: 1; align-items: flex-end; min-width: 0; height: calc(var(--tab) + var(--lift) + var(--under)); overflow: auto hidden; scrollbar-width: none; }
nav::-webkit-scrollbar { display: none; }
.tabs a, .tabs button { display: flex; flex: 1 0 auto; justify-content: center; height: calc(var(--tab) + var(--under)); border-radius: 12px 12px 0 0; pointer-events: auto; }
.tabs a { min-width: 58px; padding: 0 11px; font-size: .9375rem; font-weight: 700; line-height: 50px; text-decoration: none; transition: height .28s cubic-bezier(.2, .8, .2, 1); }
.tabs a span { overflow: hidden; max-width: 42cqw; text-overflow: ellipsis; white-space: nowrap; }
.tabs a[aria-current] { height: calc(var(--tab) + var(--lift) + var(--under)); }
.tabs :focus-visible { outline-offset: -5px; }
.tabs button { flex: none; width: 54px; height: calc(var(--tab) + var(--under)); padding-top: 14px; border-radius: 12px 0 0; background: var(--text); color: var(--bg); }

@media (min-width: 900px) {
  /* Il foglio si apre in due pagine: a sinistra il colore, a destra i piatti. */
  .binder { --edge: 48px; --tab: 60px; }
  .sheet { display: grid; grid-template-columns: 38cqw minmax(0, 1fr); align-items: start; }
  .front { position: sticky; top: 0; height: 100cqh; padding: 20px 40px calc(var(--tab) + var(--lift) + 28px); }
  h2.display { font-size: min((38cqw - 80px) / var(--widest), 11cqw, 34cqh); }
  .title p { font-size: 1.375rem; }
  .page { min-height: 100cqh; }
  .dishes { padding-top: 44px; }
  .photo { height: auto; margin: 0; aspect-ratio: 3 / 2; }
  .tabs a { padding: 0 24px; font-size: 1.0625rem; line-height: 56px; }
  .tabs button { width: 84px; padding-top: 17px; }
}
@media (min-width: 1200px) {
  .dishes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 40px; }
  .dishes > li:not(.pictured) { border-top: 1.5px solid var(--line); }
  .dishes > li:not(.pictured):first-child, .dishes > li:not(.pictured):first-child + li:not(.pictured) { border-top: 0; }
}
@media (prefers-reduced-motion: reduce) { .tabs a { transition: none; } }
</style>
