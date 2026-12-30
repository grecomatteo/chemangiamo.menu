<script setup lang="ts">
import { PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue'
import { TAGS } from '#shared/allergens'
import { fitLines, textWidth } from '#shared/lettering'
import { formatPrice } from '#shared/price'
import type { MenuItem, PublicMenu } from '#shared/types'
import { counterColors } from './counter'
import { buildSlides, findSlide } from './slides'
import StandPhoto from './StandPhoto.vue'
import './giostra.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const slides = computed(() => buildSlides(menu.sections))
const sections = computed(() => slides.value.filter(({ first }) => first).map(({ section }) => section))
/** Il nome più grande che sta sopra il piatto; quello di un elenco ha meno spazio. */
const names = computed(() => slides.value.map(({ item, section }) => {
  const { heading } = menu.theme.fonts
  const name = (item ?? section).name.toUpperCase()
  const { lines, widest } = fitLines(name, heading, { height: item ? 0.62 : 0.3, leading: 1.04, max: 7 })
  // Su uno schermo largo i nomi non lunghissimi stanno in una riga sola.
  const row = textWidth(name, heading)
  return { lines, row: row < 13, style: { '--widest': widest, '--lines': lines.length, '--row': row } }
}))
const single = ({ prices }: MenuItem) => prices.length === 1 && !prices[0]!.label
const from = ({ prices }: MenuItem) => Math.min(...prices.map(({ cents }) => cents))

const scroller = useTemplateRef('scroller')
const tabs = useTemplateRef('tabs')
const current = ref(0)
const slideAt = (index: number) => scroller.value?.querySelectorAll<HTMLElement>('.slide')[index]
const middle = (slide: HTMLElement) => slide.offsetLeft - (scroller.value!.clientWidth - slide.offsetWidth) / 2

let frame = 0
function onScroll() {
  frame ||= requestAnimationFrame(readPlace)
}
function readPlace() {
  frame = 0
  const [start, next] = [slideAt(0), slideAt(1)]
  if (start && next) current.value = Math.min(slides.value.length - 1, Math.max(0, Math.round(scroller.value!.scrollLeft / (next.offsetLeft - start.offsetLeft))))
}
function show(index: number, instant = false) {
  const slide = slideAt(index)
  if (!slide) return
  // Da lontano si arriva subito: far passare trenta piatti davanti agli occhi stanca.
  const jump = instant || Math.abs(index - current.value) > 3 || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  scroller.value!.scrollTo({ left: middle(slide), behavior: jump ? 'instant' : 'smooth' })
}
function goTo(id: string, instant = false) {
  const index = findSlide(slides.value, id)
  show(index, instant)
  const row = document.getElementById(id)
  if (row?.closest('.rows')) row.closest('.rows')!.scrollTop = row.offsetTop
}
const active = computed(() => slides.value[current.value]?.section.id)
watch(active, async () => {
  await nextTick()
  const tab = tabs.value?.querySelector<HTMLElement>('[aria-current]')
  if (tab) tabs.value!.scrollTo({ left: tab.offsetLeft - (tabs.value!.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
})
const route = useRoute()
onMounted(() => {
  if (route.hash) goTo(route.hash.slice(1), true)
  // Chi scorre prima che la pagina sia pronta è già su un altro piatto.
  readPlace()
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const listing = ref(false)
const detail = ref<MenuItem | null>(null)
</script>

<template>
  <div class="giostra" :style="counterColors(menu.theme)">
    <div class="stage">
      <header>
        <NuxtLink to="/" class="home-link" aria-label="Torna alla copertina"><PhCaretLeft :size="22" weight="bold" aria-hidden="true" /></NuxtLink>
        <h1 class="display">{{ menu.restaurant.name }}</h1>
        <button v-if="slides.length" type="button" class="all" @click="listing = true">Vedi tutti</button>
        <nav v-if="sections.length > 1" ref="tabs" aria-label="Categorie del menu">
          <a v-for="section in sections" :key="section.id" :href="`#${section.id}`" :aria-current="section.id === active || undefined" @click.prevent="goTo(section.id)">{{ section.name }}</a>
        </nav>
      </header>

      <main v-if="slides.length" ref="scroller" class="scroller" tabindex="0" aria-label="Piatti, scorri di lato" @scroll.passive="onScroll">
        <div class="track">
          <div class="bench counter" aria-hidden="true"><div class="checks" /></div>
          <section v-for="({ id, section, first, item, list }, i) in slides" :id="first ? section.id : undefined" :key="id" class="slide" :class="{ now: i === current, listed: list, sold: item?.soldOut }" :aria-label="section.name">
            <h2 class="name display" :class="{ row: names[i]!.row }" :style="names[i]!.style">
              <button v-if="item" type="button" aria-haspopup="dialog" :aria-label="item.name" @click="detail = item"><span v-for="(line, n) in names[i]!.lines" :key="n">{{ `${line} ` }}</span></button>
              <template v-else><span v-for="(line, n) in names[i]!.lines" :key="n">{{ `${line} ` }}</span></template>
            </h2>
            <template v-if="item">
              <StandPhoto class="photo" :photo="item.photo!" sizes="(min-width: 900px) 46vw, 90vw" :eager="Math.abs(i - current) < 2" />
              <div class="about">
                <div class="words">
                  <p v-if="item.description" class="text">{{ item.description }}</p>
                  <p class="tags"><span class="more" aria-hidden="true">Allergeni</span> {{ item.tags.map(tag => TAGS[tag]).join(', ') }}</p>
                </div>
                <b v-if="item.soldOut" class="price small">Esaurito</b>
                <b v-else-if="single(item)" class="price display">{{ formatPrice(item.prices[0]!.cents) }}</b>
                <ul v-else-if="item.prices.length && item.prices.length < 4" class="prices">
                  <li v-for="price in item.prices" :key="price.label"><span>{{ price.label }}</span> <b class="price small">{{ formatPrice(price.cents) }}</b></li>
                </ul>
                <b v-else-if="item.prices.length" class="price small">da {{ formatPrice(from(item)) }}</b>
              </div>
            </template>
            <div v-else class="paper counter"><div class="checks" aria-hidden="true" /><div class="rows">
              <p v-if="section.description" class="lead">{{ section.description }}</p>
              <ul>
                <li v-for="dish in list" :id="dish.id" :key="dish.id" :class="{ sold: dish.soldOut }">
                  <button type="button" aria-haspopup="dialog" @click="detail = dish">
                    <span class="dish">{{ dish.name }}</span>
                    <span v-if="dish.description" class="text">{{ dish.description }}</span>
                  </button>
                  <b v-if="dish.soldOut">Esaurito</b>
                  <ul v-else-if="dish.prices.length">
                    <li v-for="price in dish.prices" :key="price.label"><span v-if="price.label">{{ price.label }}</span> <b>{{ formatPrice(price.cents) }}</b></li>
                  </ul>
                </li>
              </ul>
            </div></div>
          </section>
        </div>
      </main>
      <p v-else class="empty">Il menu è in preparazione.</p>

      <div v-if="slides.length > 1" class="steps">
        <button type="button" aria-label="Precedente" :disabled="current === 0" @click="show(current - 1)"><PhCaretLeft :size="24" weight="bold" aria-hidden="true" /></button>
        <p aria-live="polite">{{ current + 1 }} di {{ slides.length }}</p>
        <button type="button" aria-label="Successivo" :disabled="current === slides.length - 1" @click="show(current + 1)"><PhCaretRight :size="24" weight="bold" aria-hidden="true" /></button>
      </div>
    </div>

    <footer>
      <p v-if="menu.restaurant.coverChargeCents">Coperto {{ formatPrice(menu.restaurant.coverChargeCents) }}</p>
      <p v-if="menu.restaurant.note" class="note">{{ menu.restaurant.note }}</p>
      <p>Per allergie o intolleranze rivolgiti al personale prima di ordinare.</p>
    </footer>
    <MenuSignature :menu="menu" />

    <MenuSheet :open="!!detail" :title="detail?.name ?? ''" @close="detail = null"><MenuItemInfo v-if="detail" :item="detail" /></MenuSheet>
    <MenuIndex :open="listing" :sections="menu.sections" @close="listing = false" @pick="goTo" />
  </div>
</template>

<style scoped>
:global(html:has(.giostra dialog[open])) { overflow: hidden; }
/* Tutto sta in una schermata. --bench è l'altezza del bancone, uguale per tutti: scorrendo la riga resta ferma. */
.stage {
  --edge: 20px; --top: 112px; --bench: 252px; --slide: 100cqw; --tile: 10cqw; --strip: 10cqw;
  --photo: min(72cqw, 100cqh - var(--top) - var(--bench) - 88px);
  /* Sopra il piatto resta questo spazio per il nome. */
  --room: calc(100cqh - var(--top) - var(--bench) - var(--photo) + var(--strip) * .62);
  position: relative; height: 100svh; min-height: 560px; container-type: size;
}
header { position: absolute; z-index: 3; inset: 0 0 auto; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; column-gap: 4px; padding: max(8px, env(safe-area-inset-top)) var(--edge) 0 6px; }
.home-link { display: grid; place-items: center; width: 44px; height: 48px; }
h1.display { overflow: hidden; font-size: 1.5rem; line-height: 1.3; text-overflow: ellipsis; }
.all.all { min-height: 44px; margin-left: 12px; padding: 0 16px; border: 2px solid; border-radius: 22px; font-weight: 700; }
nav { position: relative; grid-column: 1 / -1; display: flex; gap: 22px; overflow-x: auto; margin: 2px calc(var(--edge) * -1) 0 -6px; padding: 0 var(--edge); scrollbar-width: none; }
nav::-webkit-scrollbar { display: none; }
nav a { flex: none; font-weight: 700; line-height: 46px; text-decoration: none; white-space: nowrap; }
nav a[aria-current] { box-shadow: inset 0 -4px var(--check); }
nav :focus-visible { outline-offset: -3px; }

.scroller { height: 100%; overflow: auto hidden; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; }
.scroller::-webkit-scrollbar { display: none; }
.scroller:focus-visible { outline-offset: -6px; }
.track { position: relative; display: flex; width: max-content; height: 100%; padding: 0 calc((100cqw - var(--slide)) / 2); }
.bench { position: absolute; inset: auto 0 0; height: var(--bench); }
.checks { height: var(--strip); }
.slide { position: relative; flex: none; width: var(--slide); height: 100%; overflow: clip; scroll-snap-align: center; scroll-snap-stop: always; }
.name { position: absolute; inset: var(--top) 0 auto; display: grid; place-content: center; height: var(--room); font-size: min(var(--slide) * .88 / var(--widest), var(--room) * .94 / (var(--lines) * 1.04), var(--slide) * .34); line-height: 1.04; text-align: center; }
.name.display { line-height: 1.04; }
.name button { display: block; font: inherit; letter-spacing: inherit; text-transform: inherit; white-space: nowrap; }
.name button span { display: block; }
/* Si tocca tutta la schermata, non solo il nome. */
.name button::after { content: ''; position: absolute; z-index: 1; inset: -200cqh 0; }
/* Due classi: deve vincere su StandPhoto, in qualunque ordine arrivino i fogli di stile. */
.slide .photo { position: absolute; right: 0; bottom: calc(var(--bench) - var(--strip) * .62); left: 0; height: var(--photo); margin: auto; width: 90%; }
.about { position: absolute; inset: calc(100% - var(--bench) + var(--strip) + 14px) var(--edge) auto; display: flex; justify-content: space-between; gap: 18px; color: var(--bg); }
.words { display: grid; gap: 4px; min-width: 0; font-weight: 500; line-height: 1.3; }
.words .text { display: -webkit-box; overflow: hidden; max-width: 34ch; text-wrap: balance; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.tags { overflow: hidden; padding-bottom: 5px; font-size: .9375rem; white-space: nowrap; text-overflow: ellipsis; }
.more { margin-right: 10px; }
.more { font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.price { flex: none; color: var(--price); font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }
.price.display { font-size: 2.625rem; }
.price.small { font-size: 1.375rem; font-weight: 800; }
.prices { flex: none; text-align: right; }
.prices span { font-size: .9375rem; }
.slide.sold .photo { filter: grayscale(1); opacity: .6; }

/* I piatti senza foto: un foglio appoggiato sul bancone. */
.listed .name { inset: var(--top) 0 auto; height: min(22cqh, 34cqw); font-size: min(var(--slide) * .88 / var(--widest), min(22cqh, 34cqw) * .8 / (var(--lines) * 1.04)); }
.paper { position: absolute; inset: calc(var(--top) + min(22cqh, 34cqw)) 0 84px; display: flex; flex-direction: column; }
.rows { position: relative; flex: 1; min-height: 0; overflow-y: auto; padding: 4px var(--edge) 20px; scrollbar-width: none; }
.lead { padding: 14px 0 6px; font-weight: 500; line-height: 1.35; }
.rows > ul > li { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 2px 18px; padding: 14px 0; border-bottom: 2px solid; }
.rows > ul > li:last-child { border: 0; }
.rows button { flex: 1 1 170px; min-width: 0; text-align: left; }
.dish { display: block; font-size: 1.1875rem; font-weight: 800; line-height: 1.25; overflow-wrap: break-word; }
.rows .text { display: block; margin-top: 2px; line-height: 1.35; }
.rows li ul { text-align: right; }
.rows b { font-size: 1.1875rem; font-weight: 800; font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }
.rows .sold button { opacity: .65; }

.steps { position: absolute; z-index: 2; inset: auto 0 0; display: flex; align-items: center; justify-content: space-between; max-width: 620px; height: 84px; margin: 0 auto; padding: 0 var(--edge) 6px; color: var(--bg); font-weight: 700; font-variant-numeric: lining-nums tabular-nums; }
.steps button { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 50%; background: var(--bg); color: var(--text); transition: transform .15s ease-out; }
.steps button:active { transform: scale(.94); }
.steps button:disabled { opacity: .3; }
.empty { padding: 40cqh 20px 0; text-align: center; }
footer { display: grid; gap: 8px; padding: 28px 20px; color: var(--muted); }
.note { white-space: pre-line; }

@media (max-height: 640px) {
  .stage { --bench: 222px; --top: 104px; --photo: min(72cqw, 100cqh - var(--top) - var(--bench) - 70px); }
}
@media (min-width: 700px) {
  .stage { --slide: 56cqw; --tile: 4cqw; --strip: 4cqw; --bench: 250px; --photo: min(44cqw, 44cqh); --edge: 36px; }
  header { padding-left: 22px; }
  nav { margin-left: -22px; }
  .slide { overflow: visible; }
  /* I vicini si affacciano dai lati, ma parla solo quello al centro. */
  .name, .about { transition: opacity .3s ease-out; }
  .slide:not(.now) :is(.name, .about) { opacity: 0; }
  .slide:not(.now) .name button::after { opacity: 0; }
  .about { right: 0; left: 0; }
  footer { padding: 36px; }
}
@media (min-width: 900px) and (min-aspect-ratio: 1) {
  .row { --widest: var(--row) !important; --lines: 1 !important; }
  .row span, .row button span { display: inline; }
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view(inline)) {
    .photo { animation: ride linear both; animation-timeline: view(inline); }
    .photo.tonda { animation-name: roll; }
  }
}
@keyframes ride { from { transform: translateX(-14cqw) rotate(12deg) scale(.7); } 50% { transform: none; } to { transform: translateX(14cqw) rotate(-12deg) scale(.7); } }
@keyframes roll { from { transform: rotate(130deg); } 50% { transform: none; } to { transform: rotate(-130deg); } }
</style>
