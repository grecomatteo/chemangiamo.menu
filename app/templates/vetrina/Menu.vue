<script setup lang="ts">
import { PhMagnifyingGlass, PhX } from '@phosphor-icons/vue'
import { formatPrice } from '#shared/price'
import type { MenuItem, PublicMenu } from '#shared/types'
import ItemCard from './ItemCard.vue'
import ItemSheet from './ItemSheet.vue'
import './vetrina.css'

const { menu } = defineProps<{ menu: PublicMenu }>()

const initial = computed(() => menu.restaurant.name.trim().charAt(0).toUpperCase())
const selected = ref<MenuItem | null>(null)

const searching = ref(false)
const query = ref('')
const input = useTemplateRef('input')
const sections = computed(() => searchSections(menu.sections, query.value))
// Una sezione senza nemmeno una foto usa schede basse, invece di una fila di riquadri vuoti.
const withPhotos = computed(() => new Set(menu.sections.filter(({ items }) => items.some(item => item.photo)).map(({ id }) => id)))
const count = computed(() => sections.value.reduce((sum, section) => sum + section.items.length, 0))

async function toggleSearch() {
  searching.value = !searching.value
  query.value = ''
  if (!searching.value) return
  await nextTick()
  input.value?.focus()
}
watch(query, async () => {
  window.scrollTo({ top: 0 })
  await nextTick()
  updateActive()
})

const top = useTemplateRef('top')
const nav = useTemplateRef('nav')
const topHeight = ref(140)
const active = ref(menu.sections[0]?.id)

// Si evidenzia l'ultima sezione passata sotto l'intestazione. Dopo un tocco sulla barra
// la scelta resta ferma finché lo scorrimento non finisce, così i pulsanti non lampeggiano.
let jumpTimer: ReturnType<typeof setTimeout> | undefined
let frame = 0
function endJump() {
  jumpTimer = undefined
}
function updateActive() {
  frame = 0
  const page = document.documentElement
  const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 2
  const passed = sections.value.filter(({ id }) =>
    (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= topHeight.value + 40)
  active.value = (atEnd ? sections.value : passed).at(-1)?.id ?? sections.value[0]?.id
}
function onScroll() {
  if (jumpTimer) {
    clearTimeout(jumpTimer)
    jumpTimer = setTimeout(endJump, 120)
  }
  else if (!frame) {
    frame = requestAnimationFrame(updateActive)
  }
}
function goTo(id: string) {
  active.value = id
  clearTimeout(jumpTimer)
  jumpTimer = setTimeout(endJump, 400)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
}
watch(active, async () => {
  await nextTick()
  const bar = nav.value
  const link = bar?.querySelector<HTMLElement>('[aria-current]')
  if (bar && link) bar.scrollTo({ left: link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' })
})

let observer: ResizeObserver | undefined
onMounted(() => {
  observer = new ResizeObserver(() => {
    topHeight.value = top.value?.offsetHeight ?? topHeight.value
  })
  if (top.value) observer.observe(top.value)
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('scroll', onScroll)
  clearTimeout(jumpTimer)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div class="vetrina" :style="{ '--top': `${topHeight}px` }">
    <div ref="top" class="top">
      <header>
        <div class="title">
          <p v-if="menu.sections.length" aria-live="polite">{{ count }} {{ count === 1 ? 'prodotto' : 'prodotti' }}</p>
          <h1><NuxtLink to="/">{{ menu.restaurant.name }}</NuxtLink></h1>
        </div>
        <button v-if="menu.sections.length" type="button" class="toggle" :aria-label="searching ? 'Chiudi la ricerca' : 'Cerca nel menu'" :aria-expanded="searching" @click="toggleSearch">
          <span><component :is="searching ? PhX : PhMagnifyingGlass" :size="20" weight="bold" aria-hidden="true" /></span>
        </button>
        <label v-if="searching" class="search">
          <PhMagnifyingGlass :size="20" aria-hidden="true" />
          <input
            ref="input" v-model="query" type="search" enterkeyhint="search" autocomplete="off"
            placeholder="Piatto o ingrediente" aria-label="Cerca nel menu"
            @keydown.esc="toggleSearch" @keydown.enter="input?.blur()"
          >
        </label>
      </header>
      <nav v-if="sections.length" ref="nav" aria-label="Sezioni del menu">
        <a
          v-for="section in sections" :key="section.id" :href="`#${section.id}`"
          :aria-current="section.id === active || undefined" @click.prevent="goTo(section.id)"
        >{{ section.name }}</a>
      </nav>
    </div>

    <main>
      <p v-if="!menu.sections.length" class="empty">Il menu è in preparazione.</p>
      <p v-else-if="!sections.length" class="empty">
        Nessun piatto con “{{ query }}”.
        <button type="button" @click="toggleSearch">Mostra tutto il menu</button>
      </p>
      <section v-for="(section, index) in sections" :id="section.id" :key="section.id">
        <h2>{{ section.name }}</h2>
        <p v-if="section.description" class="section-text">{{ section.description }}</p>
        <ul>
          <li v-for="(item, position) in section.items" :key="item.id">
            <ItemCard :item="item" :initial="initial" :eager="index === 0 && position < 4" :compact="!withPhotos.has(section.id)" @open="selected = item" />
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

    <ItemSheet :item="selected" @close="selected = null" />
  </div>
</template>

<style scoped>
.vetrina { --edge: max(18px, calc((100vw - 1240px) / 2)); }
.top { position: sticky; top: 0; z-index: 2; background: var(--bg); }
header { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px 16px; padding: 16px var(--edge) 12px; }
.title { flex: 1; min-width: 0; }
.title p { color: var(--muted); }
h1 { overflow: hidden; font-family: var(--font-heading); font-size: 1.625rem; font-weight: 700; line-height: 1.25; letter-spacing: -.5px; text-overflow: ellipsis; white-space: nowrap; }
h1 a { text-decoration: none; }
.toggle { display: grid; flex: none; place-items: center; width: 44px; height: 44px; border-radius: 50%; }
.toggle span { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--line); border-radius: 50%; background: var(--tint); }
.search { display: flex; flex: 1 0 100%; align-items: center; gap: 12px; padding: 0 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); }
.search:focus-within { border-color: var(--accent); }
.search svg { flex: none; color: var(--muted); }
/* 16px: sotto questa misura iPhone ingrandisce la pagina quando si scrive. */
.search input { width: 100%; height: 48px; border: 0; background: none; font-size: 1rem; outline: none; }
.search input::placeholder { color: var(--muted); opacity: 1; }
/* La ricerca si chiude dal pulsante in alto: quella del browser sarebbe un doppione. */
.search input::-webkit-search-cancel-button { display: none; }
nav { position: relative; display: flex; gap: 8px; overflow-x: auto; padding: 4px var(--edge) 14px; scrollbar-width: none; }
nav a { flex: none; padding: 0 20px; border: 1px solid var(--line); border-radius: 21px; background: var(--surface); font-size: .9375rem; font-weight: 600; line-height: 40px; letter-spacing: -.1px; text-decoration: none; white-space: nowrap; transition: background-color .15s, color .15s; }
nav a[aria-current] { border-color: var(--text); background: var(--text); color: var(--bg); }
main { padding: 0 var(--edge); }
section { padding-bottom: 20px; scroll-margin-top: calc(var(--top) - 1px); }
/* Copre anche l'ombra ai lati delle schede, che sotto il titolo sfumano invece di essere tagliate a metà. */
h2 { position: sticky; top: calc(var(--top) - 1px); z-index: 1; margin: 0 -4px; padding: 10px 4px; background: linear-gradient(var(--bg) calc(100% - 10px), transparent); font-family: var(--font-heading); font-size: 1.0625rem; font-weight: 700; line-height: 24px; letter-spacing: -.3px; }
.section-text { margin: -4px 0 12px; color: var(--muted); }
section ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 12px; }
.empty { padding: 48px 0; font-size: .9375rem; text-align: center; color: var(--muted); }
.empty button { display: block; min-height: 44px; margin: 8px auto 0; font-weight: 600; color: var(--text); text-decoration: underline; text-underline-offset: 3px; }
footer { display: grid; gap: 6px; padding: 20px var(--edge); font-size: .8125rem; color: var(--muted); }
.note { white-space: pre-line; }

@media (min-width: 640px) { header { padding-top: 28px; } }
@media (min-width: 768px) { section ul { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (min-width: 1024px) { section ul { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
</style>
