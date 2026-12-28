<script setup lang="ts">
import { PhCaretDown, PhCaretLeft, PhCaretUp, PhGrains, PhMagnifyingGlass, PhPlay, PhShareFat } from '@phosphor-icons/vue'
import { ALLERGENS, TAGS } from '#shared/allergens'
import { formatPrice } from '#shared/price'
import type { MenuItem, PublicMenu } from '#shared/types'
import { buildSlides, findSlide, isStory } from './feed'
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
const paused = ref(false)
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
  paused.value = false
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
          :class="{ playing: place === current, paused, sold: slide.item.soldOut, story: isStory(slide.item.photo!) }"
        >
          <div v-if="near(place)" class="ambient" aria-hidden="true"><MenuPhoto :photo="slide.item.photo!" sizes="(min-width: 900px) 620px, 100vw" /></div>
          <div class="media" :style="{ '--ratio': slide.item.photo!.width / slide.item.photo!.height }" @click="paused = !paused">
            <LivePhoto v-if="near(place)" :photo="slide.item.photo!" :alt="slide.item.name" sizes="(min-width: 900px) 620px, 100vw" :eager="place - current < 2" />
            <PhPlay v-if="paused && place === current" class="play" :size="64" weight="fill" aria-hidden="true" />
          </div>
          <div class="info">
            <div class="text">
              <h2>{{ slide.item.name }}</h2>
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
        <NuxtLink to="/" class="back">Torna alle categorie</NuxtLink>
        <MenuSignature :menu="menu" />
      </footer>
    </main>

    <p v-if="!moved && slides.length > 1 && slides[current]?.kind === 'dish'" class="hint" aria-hidden="true"><PhCaretUp :size="18" weight="bold" />Scorri</p>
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
                <MenuPhoto v-if="item.photo" :photo="item.photo" sizes="48px" />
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
.dish { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
/* Foto orizzontale o quadrata: in alto e quasi intera. Se il testo è lungo, cede lei lo spazio. */
.media { position: relative; flex: 0 1 max(114vw, 57%); min-height: 40%; overflow: hidden; border-radius: 0 0 32px 32px; background: var(--surface); }
/* Dietro al testo si intravede la stessa foto, sfocata. È disegnata piccola e poi ingrandita: la sfocatura costa poco. */
.ambient { position: absolute; top: 50%; left: 50%; width: 12.5%; height: 12.5%; overflow: hidden; transform: translate(-50%, -50%) scale(8.8); }
.ambient img { width: 100%; height: 100%; object-fit: cover; filter: blur(5px); }
.ambient::after { content: ''; position: absolute; inset: 0; background: rgb(0 0 0 / .74); }
/* Foto in formato storia: a tutto schermo. Si ferma prima del testo, che così non copre il piatto, e sfuma nella sua copia sfocata. */
/* Sotto continua il bordo basso della foto, di solito il tavolo: così il passaggio si nota poco. */
.story .ambient img { transform: scale(2.4); transform-origin: 50% 100%; }
.story .ambient::after { background: rgb(0 0 0 / .3); }
.story .media { position: absolute; inset: 0 0 auto; height: min(100% - 170px, 130vw / var(--ratio)); border-radius: 0; background: none; -webkit-mask-image: linear-gradient(#000 82%, transparent); mask-image: linear-gradient(#000 82%, transparent); }
.playing .media { view-transition-name: storia; }
.play { position: absolute; top: 45%; left: 50%; z-index: 1; translate: -50% -50%; color: #fff; filter: drop-shadow(0 2px 12px rgb(0 0 0 / .5)); opacity: .9; }
.info { position: relative; display: flex; flex: 1 0 auto; flex-direction: column; justify-content: space-between; gap: 16px; padding: 20px 20px max(32px, calc(env(safe-area-inset-bottom) + 16px)); }
.story .info { position: absolute; inset: auto 0 0; padding-top: 56px; background: linear-gradient(transparent, rgb(0 0 0 / .42)); text-shadow: 0 1px 14px rgb(0 0 0 / .55); pointer-events: none; }
.info > * { pointer-events: auto; }
.text { min-width: 0; }
.dish h2 { font-family: var(--font-heading); font-size: clamp(2rem, 10.5vw, 2.75rem); font-weight: 800; line-height: 1; letter-spacing: -.03em; overflow-wrap: break-word; }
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

.end { --edge: 24px; display: grid; align-content: center; justify-items: start; gap: 14px; min-height: 100%; padding: 84px 24px 88px; color: var(--muted); }
.end > .signature { position: absolute; inset: auto 0 0; }
.note { white-space: pre-line; }
.back { display: grid; place-items: center; min-height: 54px; margin-top: 12px; padding: 0 28px; border-radius: 27px; background: var(--accent); color: var(--on-accent); font-weight: 700; text-decoration: none; }
.empty { display: grid; place-items: center; height: 100%; color: var(--muted); }
.hint { position: absolute; bottom: 8px; left: 50%; display: flex; align-items: center; gap: 4px; translate: -50% 0; font-size: .8125rem; font-weight: 600; pointer-events: none; }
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
.results img { flex: none; width: 48px; height: 48px; border-radius: 12px; object-fit: cover; }
.result { flex: 1; min-width: 0; font-weight: 600; line-height: 1.3; overflow-wrap: break-word; }
.from { flex: none; font-variant-numeric: tabular-nums; color: var(--muted); }

@media (max-width: 899.98px) {
  .dish, header.over, .hint { --bg: #000; --text: #fff; --muted: rgb(255 255 255 / .84); color: var(--text); }
  header.over { background: linear-gradient(rgb(0 0 0 / .5), transparent); }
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
  .media { height: auto; min-height: 0; max-height: 100%; aspect-ratio: 1; border-radius: 28px; }
  .ambient { display: none; }
  .story .media { position: relative; inset: auto; height: min(100%, 760px); aspect-ratio: auto; border-radius: 28px; -webkit-mask-image: none; mask-image: none; }
  .info, .story .info { position: static; justify-content: flex-start; gap: 32px; padding: 0; background: none; text-shadow: none; }
  .dish h2 { font-size: clamp(2.5rem, 4.2vw, 3.75rem); }
  .dish .description { font-size: 1.125rem; }
  .price { margin-top: 22px; }
  .price :deep(b) { font-size: 1.75rem; }
  .list { max-width: 820px; padding: 64px 96px 64px 24px; }
  .end > p { max-width: 592px; }
  .hint { display: none; }
  .arrows { position: absolute; right: 28px; bottom: 50%; display: grid; gap: 12px; translate: 0 50%; }
  .arrows button { background: var(--surface); }
  .arrows button:disabled { opacity: .35; cursor: default; }
}
@media (prefers-reduced-motion: no-preference) {
  .hint svg { animation: nudge 1.4s ease-in-out infinite; }
  .playing .text > * { animation: enter .5s cubic-bezier(.2, .8, .2, 1) backwards; }
  .playing .text > :nth-child(2) { animation-delay: .05s; }
  .playing .text > :nth-child(3) { animation-delay: .1s; }
  .playing .text > :nth-child(4) { animation-delay: .15s; }
}
@keyframes nudge { 50% { transform: translateY(-5px); } }
@keyframes enter { from { transform: translateY(14px); opacity: 0; } }
</style>
