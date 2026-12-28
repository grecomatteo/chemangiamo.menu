<script setup lang="ts">
import { PhClock, PhInstagramLogo, PhMagnifyingGlass, PhMapPin, PhPhone } from '@phosphor-icons/vue'
import { formatPrice } from '#shared/price'
import type { PublicMenu } from '#shared/types'
import LivePhoto from './LivePhoto.vue'
import StoryCard from './StoryCard.vue'
import './storie.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const info = computed(() => menu.restaurant)
const mapUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${info.value.name}, ${info.value.address}`)}`)
const count = computed(() => menu.sections.reduce((sum, { items }) => sum + items.length, 0))
/** Un logo quasi quadrato ha il contorno colorato, come le storie. Quelli larghi restano liberi. */
const squareLogo = computed(() => {
  const logo = info.value.logo
  return !!logo && Math.abs(Math.log(logo.width / logo.height)) < .25
})

const track = useTemplateRef('track')
const centered = ref(0)
const hovered = ref(-1)
const inRow = ref(true)
const playing = computed(() => inRow.value ? centered.value : hovered.value)
const lastSection = useState('storie-section', () => '')

let watcher: IntersectionObserver | undefined
let resizer: ResizeObserver | undefined
onMounted(() => {
  const row = track.value
  if (!row) return
  const cards = [...row.children] as HTMLElement[]
  resizer = new ResizeObserver(() => { inRow.value = getComputedStyle(row).display === 'flex' })
  resizer.observe(row)
  // Tornando dal menu si ritrova la categoria che si stava guardando.
  const back = cards[menu.sections.findIndex(({ id }) => id === lastSection.value)]
  if (back) row.scrollLeft = back.offsetLeft - (row.clientWidth - back.offsetWidth) / 2
  watcher = new IntersectionObserver((entries) => {
    const card = entries.find(({ isIntersecting }) => isIntersecting)?.target as HTMLElement | undefined
    if (card) centered.value = cards.indexOf(card)
  }, { root: row, rootMargin: '0px -49% 0px -49%' })
  for (const card of cards) watcher.observe(card)
})
onBeforeUnmount(() => {
  watcher?.disconnect()
  resizer?.disconnect()
})
// Il codice del menu arriva mentre si guardano le categorie: al tocco è già pronto.
onNuxtReady(() => {
  import('./Menu.vue')
  preloadRouteComponents('/menu')
})

/** La scheda toccata si allarga fino a diventare la prima foto. Dove il browser non lo sa fare, si apre e basta. */
function open(event: MouseEvent, id: string) {
  const card = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('a')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!card || reduced || !document.startViewTransition || event.metaKey || event.ctrlKey || event.shiftKey) return
  event.preventDefault()
  event.stopPropagation()
  card.style.viewTransitionName = 'storia'
  document.startViewTransition(async () => {
    await navigateTo(`/menu#${id}`)
    for (let tries = 0; tries < 40 && !document.querySelector('.storie .feed'); tries++) {
      await new Promise(resolve => setTimeout(resolve, 25))
    }
  })
}
</script>

<template>
  <main class="storie home">
    <div v-if="info.cover" class="hero playing"><LivePhoto :photo="info.cover" sizes="100vw" eager fill /></div>
    <header>
      <MenuPhoto v-if="info.logo" class="logo" :class="{ square: squareLogo }" :photo="info.logo" sizes="96px" eager />
      <div class="title">
        <h1>{{ info.name }}</h1>
        <p>{{ count }} {{ count === 1 ? 'prodotto' : 'prodotti' }}</p>
      </div>
      <NuxtLink to="/menu#cerca" class="search" aria-label="Cerca nel menu"><PhMagnifyingGlass :size="22" weight="bold" aria-hidden="true" /></NuxtLink>
    </header>

    <nav v-if="menu.sections.length" aria-label="Categorie del menu">
      <ul ref="track">
        <li
          v-for="(section, index) in menu.sections" :key="section.id"
          @click.capture="open($event, section.id)" @pointerenter="hovered = index" @pointerleave="hovered = -1"
        >
          <StoryCard :section="section" :playing="index === playing" :eager="index < 2" />
        </li>
      </ul>
    </nav>
    <p v-else class="empty">Il menu è in preparazione.</p>

    <footer>
      <p v-if="info.tagline" class="tagline">{{ info.tagline }}</p>
      <ul>
        <li v-if="info.address"><PhMapPin :size="20" aria-hidden="true" /><a :href="mapUrl">{{ info.address }}</a></li>
        <li v-if="info.hours"><PhClock :size="20" aria-hidden="true" /><span>{{ keepHours(info.hours) }}</span></li>
        <li v-if="info.phone"><PhPhone :size="20" aria-hidden="true" /><a :href="`tel:${info.phone.replace(/[^+\d]/g, '')}`">{{ info.phone }}</a></li>
        <li v-if="info.instagram"><PhInstagramLogo :size="20" aria-hidden="true" /><a :href="`https://www.instagram.com/${info.instagram}/`">{{ info.instagram }}</a></li>
      </ul>
      <p v-if="info.coverChargeCents">Coperto {{ formatPrice(info.coverChargeCents) }}</p>
      <p v-if="info.note" class="note">{{ info.note }}</p>
    </footer>
  </main>
</template>

<style scoped>
.home { --edge: 20px; position: relative; min-height: 100dvh; overflow-x: clip; }
.hero { position: absolute; inset: 0 0 auto; height: 250px; overflow: hidden; }
.hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(color-mix(in srgb, var(--bg) 25%, transparent), color-mix(in srgb, var(--bg) 70%, transparent) 45%, var(--bg)); }
header { position: relative; display: flex; align-items: center; gap: 14px; padding: max(20px, env(safe-area-inset-top)) var(--edge) 0; }
.home:has(.hero) header { padding-top: 84px; }
.logo { flex: none; width: auto; height: auto; max-width: 96px; max-height: 60px; }
.logo.square { width: 64px; height: 64px; max-height: none; border-radius: 18px; object-fit: cover; box-shadow: 0 0 0 3px var(--bg), 0 0 0 5.5px var(--accent); }
.title { flex: 1; min-width: 0; }
h1 { font-family: var(--font-heading); font-size: clamp(1.5rem, 7vw, 1.875rem); font-weight: 800; line-height: 1.05; letter-spacing: -.025em; overflow-wrap: break-word; }
.title p { margin-top: 4px; font-size: .9375rem; color: var(--muted); }
.search { display: grid; flex: none; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--glass); }
nav { position: relative; margin-top: 24px; }
nav ul { display: flex; gap: 4px; overflow-x: auto; padding: 0 calc((100% - var(--card)) / 2); scroll-snap-type: x mandatory; scrollbar-width: none; --card: min(74vw, 340px); }
nav ul::-webkit-scrollbar { display: none; }
nav li { flex: none; width: var(--card); height: clamp(330px, 56dvh, 560px); scroll-snap-align: center; }
.empty { position: relative; padding: 64px var(--edge); text-align: center; color: var(--muted); }
footer { position: relative; display: grid; gap: 14px; padding: 28px var(--edge) max(32px, env(safe-area-inset-bottom)); font-size: .9375rem; color: var(--muted); }
.tagline { font-size: 1.125rem; font-weight: 600; line-height: 1.35; color: var(--text); }
footer li { display: flex; gap: 10px; }
footer svg { flex: none; margin-top: 10px; }
footer li > :last-child { padding: 10px 0; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; }
footer a { text-decoration-color: var(--line); text-underline-offset: 4px; }
.note { font-size: .875rem; white-space: pre-line; }

@media (min-width: 900px) {
  .home { --edge: max(40px, calc((100vw - 1240px) / 2)); }
  .hero { height: 400px; }
  .home:has(.hero) header { padding-top: 150px; }
  header { gap: 20px; }
  .logo { max-width: 180px; max-height: 96px; }
  .logo.square { width: 92px; height: 92px; border-radius: 24px; }
  h1 { font-size: 3rem; }
  nav { margin-top: 40px; }
  nav ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; padding: 0 var(--edge); }
  nav li { width: auto; height: 420px; }
  footer { padding-top: 48px; }
  footer ul { display: flex; flex-wrap: wrap; gap: 0 36px; }
}
</style>
