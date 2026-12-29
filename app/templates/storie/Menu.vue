<script setup lang="ts">
import { PhCaretDown, PhCaretLeft, PhCaretUp, PhGrains, PhMagnifyingGlass, PhShareFat } from '@phosphor-icons/vue'
import { ALLERGENS, TAGS } from '#shared/allergens'
import { formatPrice } from '#shared/price'
import type { MenuItem, PublicMenu } from '#shared/types'
import { buildSlides, findSlide } from './feed'
import LivePhoto from './LivePhoto.vue'
import PriceList from './PriceList.vue'
import SheetDialog from './SheetDialog.vue'
import './storie.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const route = useRoute()
const slides = computed(() => buildSlides(menu.sections))
const filled = computed(() => menu.sections.filter(({ items }) => items.length))

const feed = useTemplateRef('feed')
const tabs = useTemplateRef('tabs')
const current = ref(0)
const moved = ref(false)
let ready = false
/** Sul telefono, sopra una foto, i testi sono sempre bianchi: il colore del locale non la copre. */
const overPhoto = computed(() => slides.value[current.value]?.kind === 'dish')
const section = computed(() => slides.value[current.value]?.section.id)
const lastSection = useState('storie-section', () => '')
/** Solo le foto vicine a quella visibile restano nella pagina: un menu lungo non riempie la memoria. */
const near = (index: number) => index >= current.value - 1 && index <= current.value + 2

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const slideElement = (index: number) => feed.value?.querySelector<HTMLElement>(`[data-slide="${index}"]`)
function goTo(index: number, smooth = false) {
  const element = slideElement(index)
  if (!element) return
  if (!smooth) current.value = index
  feed.value?.scrollTo({ top: element.offsetTop, behavior: smooth && !reduced() ? 'smooth' : 'instant' })
}
function goToId(id: string) {
  const index = findSlide(slides.value, id)
  if (index >= 0) goTo(index)
}

function centerTab() {
  const link = tabs.value?.querySelector<HTMLElement>('[aria-current]')
  const bar = tabs.value
  if (bar && link) bar.scrollTo({ left: link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' })
}
watch(current, () => {
  if (ready) moved.value = true
})
watch(section, async (id) => {
  lastSection.value = id ?? ''
  await nextTick()
  centerTab()
})

function onKey(event: KeyboardEvent) {
  if (detail.value || searching.value) return
  const step = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key]
  if (!step || slides.value[current.value]?.kind === 'list') return
  event.preventDefault()
  goTo(current.value + step, true)
}

let watcher: IntersectionObserver | undefined
onMounted(() => {
  const target = route.hash.slice(1)
  if (target === 'cerca') searching.value = true
  else if (target) goToId(target)
  lastSection.value = section.value ?? ''
  centerTab()
  nextTick(() => { ready = true })
  watcher = new IntersectionObserver((entries) => {
    const slide = entries.findLast(({ isIntersecting }) => isIntersecting)?.target as HTMLElement | undefined
    if (slide) current.value = Number(slide.dataset.slide)
  }, { root: feed.value, rootMargin: '-50% 0px -50% 0px' })
  for (const slide of feed.value?.querySelectorAll('[data-slide]') ?? []) watcher.observe(slide)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  watcher?.disconnect()
  window.removeEventListener('keydown', onKey)
})

const detail = ref<MenuItem | null>(null)
const shownDetail = ref<MenuItem | null>(null)
function openDetail(item: MenuItem) {
  shownDetail.value = item
  detail.value = item
}

const searching = ref(false)
const query = ref('')
const index = useTemplateRef('index')
const found = computed(() => searchSections(filled.value, query.value))
/** Miniature solo dove le hanno quasi tutti, così i nomi restano allineati. */
const mostlyPhotos = (items: MenuItem[]) => items.filter(({ photo }) => photo).length * 2 > items.length
function pick(id: string) {
  index.value?.requestClose()
  goToId(id)
}
watch(searching, () => { query.value = '' })

const copied = ref(false)
async function share(item: MenuItem) {
  const url = `${location.origin}/menu#${item.id}`
  try {
    if (navigator.share) return await navigator.share({ title: `${item.name}, ${menu.restaurant.name}`, url })
    await navigator.clipboard.writeText(url)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  }
  catch { /* Condivisione annullata dalla persona, o non permessa dal browser. */ }
}
</script>

<template>
  <div class="storie page">
    <h1 class="hidden">Menu di {{ menu.restaurant.name }}</h1>
    <header :class="{ over: overPhoto }">
      <NuxtLink to="/" class="round" aria-label="Torna alle categorie"><PhCaretLeft :size="24" weight="bold" aria-hidden="true" /></NuxtLink>
      <nav ref="tabs" aria-label="Categorie del menu">
        <a
          v-for="entry in filled" :key="entry.id" :href="`#${entry.id}`"
          :aria-current="entry.id === section || undefined" @click.prevent="goToId(entry.id)"
        >{{ entry.name }}</a>
      </nav>
      <button type="button" class="round" aria-label="Cerca nel menu" @click="searching = true"><PhMagnifyingGlass :size="22" weight="bold" aria-hidden="true" /></button>
    </header>

    <main ref="feed" class="feed" tabindex="-1">
      <p v-if="!slides.length" class="empty">Il menu è in preparazione.</p>
      <template v-for="(slide, place) in slides" :key="slide.id">
        <article
          v-if="slide.kind === 'dish'" :id="slide.id" :data-slide="place" class="slide dish"
          :class="{ playing: place === current, sold: slide.item.soldOut }"
        >
          <div class="media">
            <LivePhoto v-if="near(place)" extend :photo="slide.item.photo!" :alt="slide.item.name" sizes="(min-width: 900px) 620px, 100vw" :eager="place - current < 2" />
          </div>
          <div class="info">
            <div class="text">
              <h2 :class="{ long: slide.item.name.length > 28 }">{{ slide.item.name }}</h2>
              <p v-if="slide.item.description" class="description" @click="openDetail(slide.item)">{{ slide.item.description }}</p>
              <PriceList class="price" :item="slide.item" />
            </div>
            <div class="rail">
              <button type="button" @click="openDetail(slide.item)"><PhGrains :size="20" weight="bold" aria-hidden="true" />Allergeni</button>
              <button type="button" @click="share(slide.item)"><PhShareFat :size="20" weight="fill" aria-hidden="true" />{{ copied ? 'Copiato' : 'Condividi' }}</button>
            </div>
          </div>
        </article>

        <section v-else :id="slide.id" :data-slide="place" class="slide list">
          <h2>{{ slide.section.name }}</h2>
          <p v-if="slide.section.description" class="description">{{ slide.section.description }}</p>
          <ul>
            <li v-for="item in slide.items" :key="item.id" :class="{ sold: item.soldOut }">
              <button type="button" aria-haspopup="dialog" @click="openDetail(item)">
                <span class="dish-name">{{ item.name }}</span>
                <span v-if="item.description" class="description">{{ item.description }}</span>
              </button>
              <PriceList class="price" :item="item" />
            </li>
          </ul>
        </section>
      </template>

      <!-- Vale come l'ultima schermata: la categoria attiva resta quella giusta anche arrivando qui con un salto. -->
      <footer v-if="slides.length" class="slide end" :data-slide="slides.length - 1">
        <p v-if="menu.restaurant.coverChargeCents">Coperto {{ formatPrice(menu.restaurant.coverChargeCents) }}</p>
        <p v-if="menu.restaurant.note" class="note">{{ menu.restaurant.note }}</p>
        <p>Per allergie o intolleranze rivolgiti al personale prima di ordinare.</p>
        <NuxtLink to="/" class="again">Torna alle categorie</NuxtLink>
        <MenuSignature :menu="menu" />
      </footer>
    </main>

    <p v-if="!moved && slides.length > 1 && slides[current]?.kind === 'dish'" class="swipe" aria-hidden="true"><PhCaretUp :size="18" weight="bold" />Scorri</p>
    <div class="arrows">
      <button type="button" class="round" aria-label="Precedente" :disabled="current === 0" @click="goTo(current - 1, true)"><PhCaretUp :size="24" weight="bold" aria-hidden="true" /></button>
      <button type="button" class="round" aria-label="Successivo" :disabled="current >= slides.length - 1" @click="goTo(current + 1, true)"><PhCaretDown :size="24" weight="bold" aria-hidden="true" /></button>
    </div>

    <SheetDialog :open="!!detail" :title="shownDetail?.name ?? ''" @close="detail = null">
      <div v-if="shownDetail" class="sheet">
        <p v-if="shownDetail.description">{{ shownDetail.description }}</p>
        <PriceList :item="shownDetail" />
        <ul v-if="shownDetail.tags.length" class="pills"><li v-for="tag in shownDetail.tags" :key="tag">{{ TAGS[tag] }}</li></ul>
        <h3>Allergeni</h3>
        <ul v-if="shownDetail.allergens?.length" class="pills"><li v-for="key in shownDetail.allergens" :key="key">{{ ALLERGENS[key] }}</li></ul>
        <p v-else>
          {{ shownDetail.allergens
            ? 'Non contiene nessuno dei 14 allergeni da indicare per legge.'
            : 'Non ancora indicati per questo piatto: chiedi al personale.' }}
        </p>
      </div>
    </SheetDialog>

    <SheetDialog ref="index" :open="searching" title="Tutto il menu" @close="searching = false">
      <label class="field">
        <PhMagnifyingGlass :size="20" aria-hidden="true" />
        <input v-model="query" type="search" enterkeyhint="search" autocomplete="off" placeholder="Piatto o ingrediente" aria-label="Cerca nel menu">
      </label>
      <div class="results">
        <p v-if="!found.length">Nessun piatto con “{{ query }}”.</p>
        <section v-for="group in found" :key="group.id">
          <h3>{{ group.name }}</h3>
          <ul>
            <li v-for="item in group.items" :key="item.id">
              <button type="button" @click="pick(item.id)">
                <span v-if="mostlyPhotos(group.items)" class="thumb"><MenuPhoto v-if="item.photo" :photo="item.photo" sizes="48px" /></span>
                <span class="result">{{ item.name }}</span>
                <span v-if="item.prices.length" class="from">{{ item.prices.length > 1 ? 'da ' : '' }}{{ formatPrice(Math.min(...item.prices.map(({ cents }) => cents))) }}</span>
              </button>
            </li>
          </ul>
        </section>
      </div>
    </SheetDialog>
  </div>
</template>

<style scoped>
.page { position: fixed; inset: 0; }
.hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.round { display: grid; flex: none; place-items: center; width: 48px; height: 48px; border-radius: 50%; }
header { position: absolute; inset: 0 0 auto; z-index: 2; display: flex; align-items: center; padding: max(8px, env(safe-area-inset-top)) 6px 28px; background: linear-gradient(color-mix(in srgb, var(--bg) 88%, transparent) 45%, transparent); pointer-events: none; }
header > * { pointer-events: auto; }
header nav { position: relative; display: flex; flex: 1; gap: 22px; min-width: 0; overflow-x: auto; padding: 0 12px; scrollbar-width: none; -webkit-mask-image: linear-gradient(90deg, transparent, #000 14px calc(100% - 14px), transparent); mask-image: linear-gradient(90deg, transparent, #000 14px calc(100% - 14px), transparent); }
header nav::-webkit-scrollbar { display: none; }
header nav a { position: relative; flex: none; font-weight: 600; line-height: 48px; text-decoration: none; white-space: nowrap; color: var(--muted); }
header nav a[aria-current] { font-weight: 800; color: var(--text); }
header nav a[aria-current]::after { content: ''; position: absolute; inset: auto 20% 8px; height: 3px; border-radius: 3px; background: var(--text); }

.feed { height: 100%; overflow-y: auto; outline: none; scroll-snap-type: y mandatory; overscroll-behavior: contain; scrollbar-width: none; }
.feed::-webkit-scrollbar { display: none; }
.slide { position: relative; min-height: 100%; scroll-snap-align: start; scroll-snap-stop: always; }
.dish { height: 100%; overflow: hidden; }
.media { --room: 170px; position: absolute; inset: 0; overflow: hidden; }
.playing .media { view-transition-name: storia; }
/* Scurisce appena, e solo dietro alle parole. */
.info { position: absolute; inset: auto 0 0; display: grid; gap: 16px; padding: 56px 20px max(32px, calc(env(safe-area-inset-bottom) + 16px)); background: linear-gradient(transparent, rgb(0 0 0 / .4) 72px, rgb(0 0 0 / .6)); text-shadow: 0 1px 14px rgb(0 0 0 / .5); pointer-events: none; }
.info > * { pointer-events: auto; }
.text { min-width: 0; }
.dish h2 { font-family: var(--font-heading); font-size: clamp(2rem, 10.5vw, 2.75rem); font-weight: 800; line-height: 1; letter-spacing: -.03em; overflow-wrap: break-word; text-wrap: balance; }
.dish h2.long { font-size: clamp(1.625rem, 7.5vw, 2rem); line-height: 1.08; letter-spacing: -.025em; }
.description { font-size: 1rem; line-height: 1.4; color: var(--muted); }
.dish .description { display: -webkit-box; color: color-mix(in srgb, var(--text) 86%, var(--bg)); overflow: hidden; margin-top: 10px; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.price { margin-top: 14px; }
.rail { display: flex; gap: 10px; }
.rail button { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 18px; border-radius: 24px; background: color-mix(in srgb, var(--text) 14%, transparent); font-size: .9375rem; font-weight: 700; transition: transform .15s ease-out; }
.rail button:active { transform: scale(.96); }
.sold :deep(img) { filter: grayscale(1); }

.list { padding: 84px 20px 48px; }
.list h2 { font-family: var(--font-heading); font-size: clamp(2.25rem, 12vw, 3rem); font-weight: 800; line-height: 1; letter-spacing: -.03em; overflow-wrap: break-word; }
.list > .description { margin-top: 10px; }
.list ul:not(.price) { margin-top: 20px; }
.list ul:not(.price) > li { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 20px; padding: 14px 0; border-top: 1px solid var(--line); }
.list button { flex: 1 1 180px; min-width: 0; text-align: left; }
.dish-name { display: block; font-size: 1.125rem; font-weight: 700; line-height: 1.3; overflow-wrap: break-word; }
.list .price { margin-top: 0; }
.list .price :deep(b) { font-size: 1.125rem; }
.list .sold .dish-name { color: var(--muted); }

.end { --edge: 20px; display: grid; align-content: end; justify-items: start; gap: 14px; min-height: 100%; padding: 84px 20px 96px; color: var(--muted); }
.end > .signature { position: absolute; inset: auto 0 0; }
.note { white-space: pre-line; }
.again { display: grid; place-items: center; min-height: 54px; margin-top: 12px; padding: 0 28px; border-radius: 27px; background: var(--accent); color: var(--on-accent); font-weight: 700; text-decoration: none; }
.empty { display: grid; place-items: center; height: 100%; color: var(--muted); }
.swipe { position: absolute; bottom: 8px; left: 50%; display: flex; align-items: center; gap: 4px; translate: -50% 0; font-size: .8125rem; font-weight: 600; pointer-events: none; }
.arrows { display: none; }

.sheet { display: grid; gap: 14px; overflow-y: auto; padding: 0 20px max(28px, env(safe-area-inset-bottom)); }
.sheet p { color: var(--muted); }
.sheet h3 { margin-top: 6px; font-weight: 700; }
.pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pills li { padding: 5px 14px; border-radius: 20px; background: color-mix(in srgb, var(--text) 12%, var(--bg)); font-size: .9375rem; }
.field { display: flex; flex: none; align-items: center; gap: 12px; margin: 4px 20px 8px; padding: 0 16px; border-radius: 14px; background: color-mix(in srgb, var(--text) 12%, var(--bg)); }
.field:focus-within { outline: 2px solid var(--text); }
.field svg { flex: none; color: var(--muted); }
.field input { width: 100%; height: 50px; border: 0; background: none; outline: none; }
.field input::-webkit-search-cancel-button { display: none; }
.field input::placeholder { color: var(--muted); opacity: 1; }
/* Altezza fissa: scrivendo, l'elenco si accorcia ma il campo resta fermo. */
.results { height: 88dvh; overflow-y: auto; overscroll-behavior: contain; padding: 0 20px max(24px, env(safe-area-inset-bottom)); }
.results h3 { position: sticky; top: 0; z-index: 1; padding: 12px 0 8px; background: color-mix(in srgb, var(--text) 6%, var(--bg)); font-size: 1.0625rem; font-weight: 800; }
.results button { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 60px; text-align: left; }
.thumb { flex: none; width: 48px; height: 48px; overflow: hidden; border-radius: 12px; background: color-mix(in srgb, var(--text) 12%, var(--bg)); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.result { flex: 1; min-width: 0; font-weight: 600; line-height: 1.3; overflow-wrap: break-word; }
.from { flex: none; font-variant-numeric: tabular-nums; color: var(--muted); }

@media (max-width: 899.98px) {
  .dish, header.over, .swipe { --bg: #000; --text: #fff; --muted: rgb(255 255 255 / .84); color: var(--text); }
  header.over { background: linear-gradient(rgb(0 0 0 / .62), rgb(0 0 0 / .4) 55%, transparent); text-shadow: 0 1px 10px rgb(0 0 0 / .6); }
  /* Una foto a tutto schermo continua nitida dietro alle parole: serve un'ombra un po' più decisa. */
  .dish:not(:has(.extend)) .info { background: linear-gradient(transparent, rgb(0 0 0 / .5) 72px, rgb(0 0 0 / .74)); }
}
@media (min-width: 900px) {
  .page { display: grid; grid-template-columns: 300px minmax(0, 1fr); }
  header { position: static; flex-direction: column; align-items: stretch; gap: 8px; min-height: 0; padding: 28px 12px 28px 28px; background: none; }
  header nav { flex-direction: column; flex: 0 1 auto; order: 3; gap: 0; overflow: hidden auto; padding: 4px 0; -webkit-mask-image: none; mask-image: none; }
  header nav a { padding: 0 16px; border-radius: 12px; line-height: 44px; overflow: hidden; text-overflow: ellipsis; }
  header nav a[aria-current] { background: var(--surface); }
  header nav a[aria-current]::after { display: none; }
  header nav a:hover { color: var(--text); }
  .dish { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); align-items: center; gap: 48px; max-width: 1180px; padding: 32px 96px 32px 24px; }
  .media { --room: 0px; --fill: 200cqw; --fade-in: 0%; --fade-out: 100%; position: relative; inset: auto; max-height: 100%; aspect-ratio: 4 / 5; border-radius: 28px; }
  .info { position: static; gap: 32px; padding: 0; background: none; text-shadow: none; }
  .dish h2, .dish h2.long { font-size: clamp(2.25rem, 4vw, 3.5rem); }
  .dish .description { font-size: 1.125rem; }
  .price { margin-top: 22px; }
  .price :deep(b) { font-size: 1.75rem; }
  .list { max-width: 820px; padding: 64px 96px 64px 24px; }
  .end > p { max-width: 592px; }
  .swipe { display: none; }
  .arrows { position: absolute; right: 28px; bottom: 50%; display: grid; gap: 12px; translate: 0 50%; }
  .arrows button { background: var(--surface); }
  .arrows button:disabled { opacity: .35; cursor: default; }
}
@media (prefers-reduced-motion: no-preference) {
  .swipe svg { animation: nudge 1.4s ease-in-out 3; }
}
/* Solo sul telefono: sul computer il testo è già in vista mentre si scorre, e sparirebbe per un attimo. */
@media (max-width: 899px) and (prefers-reduced-motion: no-preference) {
  .playing .text > * { animation: enter .5s cubic-bezier(.2, .8, .2, 1) backwards; }
  .playing .text > :nth-child(2) { animation-delay: .05s; }
  .playing .text > :nth-child(3) { animation-delay: .1s; }
  .playing .text > :nth-child(4) { animation-delay: .15s; }
}
@keyframes nudge { 50% { transform: translateY(-5px); } }
@keyframes enter { from { transform: translateY(14px); opacity: 0; } }
</style>
