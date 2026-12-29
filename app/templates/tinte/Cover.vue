<script setup lang="ts">
import { PhArrowRight, PhClock, PhInstagramLogo, PhMapPin, PhPhone } from '@phosphor-icons/vue'
import { formatPrice } from '#shared/price'
import { fieldColors } from '#shared/palette'
import type { PublicMenu } from '#shared/types'
import { longestWord } from './blocks'
import DishPhoto from './DishPhoto.vue'
import './tinte.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const info = computed(() => menu.restaurant)
const mapUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${info.value.name}, ${info.value.address}`)}`)
const fields = computed(() => fieldColors(menu.theme))
const field = (index: number) => {
  const { background, text } = fields.value[index % fields.value.length]!
  return { '--field': background, '--ink': text }
}
// Il logo nasce per lo sfondo del locale: con il logo la copertina usa quello, senza usa l'accento.
const first = computed(() => info.value.logo ? { '--field': 'var(--bg)', '--ink': 'var(--text)' } : field(0))
const photos = computed(() => menu.sections.flatMap(({ items }) => items.flatMap(({ photo }) => photo ?? [])))
const hero = computed(() => info.value.cover ?? photos.value.find(({ shape }) => shape !== 'piena') ?? photos.value[0])
const sectionPhoto = (index: number) => menu.sections[index]!.items.find(({ photo }) => photo)?.photo
</script>

<template>
  <main class="tinte home">
    <section class="hero tint" :class="{ bare: !hero }" :style="first">
      <div class="title">
        <h1 v-if="info.logo"><MenuPhoto class="logo" :photo="info.logo" :alt="info.name" sizes="(min-width: 900px) 420px, 70vw" eager /></h1>
        <h1 v-else class="display" :style="{ '--letters': longestWord(info.name) }">{{ info.name }}</h1>
        <p v-if="info.tagline">{{ info.tagline }}</p>
        <NuxtLink v-if="menu.sections.length" to="/menu" class="open">Apri il menu</NuxtLink>
        <p v-else>Il menu è in preparazione.</p>
      </div>
      <DishPhoto v-if="hero" class="plate" :photo="hero" sizes="(min-width: 900px) 60vw, 125vw" eager />
    </section>

    <nav v-if="menu.sections.length" aria-label="Categorie del menu">
      <NuxtLink v-for="(section, index) in menu.sections" :key="section.id" :to="`/menu#${section.id}`" class="stripe tint" :style="field(index + 1)">
        <span class="display" :style="{ '--letters': longestWord(section.name) }">{{ section.name }}</span>
        <DishPhoto v-if="sectionPhoto(index)" class="bite" :photo="sectionPhoto(index)!" sizes="160px" />
        <PhArrowRight v-else :size="28" weight="bold" aria-hidden="true" />
      </NuxtLink>
    </nav>

    <footer>
      <ul>
        <li v-if="info.address"><PhMapPin :size="22" weight="bold" aria-hidden="true" /><a :href="mapUrl">{{ info.address }}</a></li>
        <li v-if="info.hours"><PhClock :size="22" weight="bold" aria-hidden="true" /><span>{{ keepHours(info.hours) }}</span></li>
        <li v-if="info.phone"><PhPhone :size="22" weight="bold" aria-hidden="true" /><a :href="`tel:${info.phone.replace(/[^+\d]/g, '')}`">{{ info.phone }}</a></li>
        <li v-if="info.instagram"><PhInstagramLogo :size="22" weight="bold" aria-hidden="true" /><a :href="`https://www.instagram.com/${info.instagram}/`">{{ info.instagram }}</a></li>
      </ul>
      <p v-if="info.coverChargeCents">Coperto {{ formatPrice(info.coverChargeCents) }}</p>
      <p v-if="info.note" class="note">{{ info.note }}</p>
    </footer>
    <MenuSignature :menu="menu" />
  </main>
</template>

<style scoped>
.home { --edge: 20px; }
.hero { position: relative; display: flex; flex-direction: column; overflow: clip; }
.title { position: relative; z-index: 1; display: grid; justify-items: start; padding: max(36px, env(safe-area-inset-top)) var(--edge) 0; }
h1 { max-width: 100%; }
h1.display { font-size: min(20vw, 150vw / var(--letters)); }
.logo { width: auto; height: auto; max-width: min(70vw, 300px); max-height: 150px; }
.title p { max-width: 24ch; margin-top: 20px; font-size: 1.25rem; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.open { display: grid; place-items: center; min-height: 58px; margin-top: 22px; padding: 0 30px; border-radius: 29px; background: var(--ink); color: var(--field); font-size: 1.1875rem; font-weight: 700; text-decoration: none; transition: transform .15s ease-out; }
.open:active { transform: scale(.97); }
/* Il piatto è più grande dello schermo: esce ai lati e sotto le categorie. */
.plate { flex: none; width: 118vw; aspect-ratio: 1; margin: 32px 0 -38vw 5vw; }
.plate.ritaglio { width: 142vw; aspect-ratio: auto; margin: 20px 0 -14vw -14vw; }
.plate.ritaglio :deep(img) { height: auto; max-height: 110vw; }
.bare { justify-content: center; min-height: 62svh; }

nav { display: grid; }
.stripe { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 104px; padding: 18px var(--edge); overflow: clip; text-decoration: none; }
.stripe .display { position: relative; z-index: 1; min-width: 0; max-width: 72%; font-size: min(2.75rem, 11.5vw, 118vw / var(--letters)); }
.bite { position: absolute; top: 50%; right: -26px; width: 150px; height: 150px; translate: 0 -50%; transition: rotate .4s cubic-bezier(.2, .8, .2, 1); }
.bite.ritaglio { right: 6px; width: 128px; height: 84px; }
.stripe:hover .bite:not(.ritaglio) { rotate: 24deg; }
.stripe:focus-visible { outline-offset: -6px; }

footer { display: grid; gap: 14px; padding: 32px var(--edge); }
footer li { display: flex; gap: 12px; }
footer svg { flex: none; margin-top: 10px; }
footer li > :last-child { padding: 9px 0; font-weight: 600; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; }
footer a { text-underline-offset: 4px; }
footer p { color: var(--muted); }
.note { white-space: pre-line; }

@media (max-width: 350px) { .bite:not(.ritaglio) { right: -46px; } }
@media (min-width: 900px) {
  .home { --edge: 48px; }
  .hero { flex-direction: row; align-items: center; min-height: min(86svh, 860px); }
  .title { flex: none; width: 50%; padding: 48px 0 48px var(--edge); }
  h1.display { font-size: min(8.4vw, 9rem, 66vw / var(--letters)); }
  .logo { max-width: 420px; max-height: 240px; }
  .title p { margin-top: 20px; font-size: 1.5rem; }
  .plate, .plate.ritaglio, .plate.piena, .plate.tonda { position: absolute; top: 50%; right: -9vw; flex: none; width: 58vw; height: auto; min-height: 0; margin: 0; translate: 0 -50%; }
  .plate.ritaglio { aspect-ratio: 1.4; --stand: 50% 50%; }
  .plate.ritaglio :deep(img) { height: 100%; max-height: none; }
  nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .stripe { min-height: 168px; padding: 24px 48px; }
  .stripe:nth-child(odd) { padding-left: var(--edge); }
  .stripe:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .stripe .display { font-size: min(4rem, 60vw / var(--letters)); }
  .bite { right: 24px; width: 230px; height: 230px; }
  .bite.ritaglio { right: 40px; width: 210px; height: 140px; }
  footer { padding-block: 56px; }
  footer ul { display: flex; flex-wrap: wrap; gap: 4px 40px; }
}
@media (prefers-reduced-motion: no-preference) {
  .plate { animation: serve .8s cubic-bezier(.2, .8, .2, 1) backwards; }
}
@keyframes serve { from { transform: translateY(18%) rotate(-10deg); } }
</style>
