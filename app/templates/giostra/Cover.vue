<script setup lang="ts">
import { PhArrowRight, PhClock, PhInstagramLogo, PhMapPin, PhPhone } from '@phosphor-icons/vue'
import { fitLines } from '#shared/lettering'
import { formatPrice } from '#shared/price'
import type { PublicMenu } from '#shared/types'
import { counterColors } from './counter'
import StandPhoto from './StandPhoto.vue'
import './giostra.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const info = computed(() => menu.restaurant)
const mapUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${info.value.name}, ${info.value.address}`)}`)
const title = computed(() => fitLines(info.value.name.toUpperCase(), menu.theme.fonts.heading, { height: 0.6, leading: 1.02, max: 3 }))
const photos = computed(() => menu.sections.flatMap(({ items }) => items.flatMap(({ photo }) => photo ?? [])))
const hero = computed(() => info.value.cover ?? photos.value.find(({ shape }) => shape !== 'piena') ?? photos.value[0])
</script>

<template>
  <main class="giostra home" :style="counterColors(menu.theme)">
    <section class="hero" :class="{ bare: !hero }">
      <div class="title">
        <h1 v-if="info.logo"><MenuPhoto class="logo" :photo="info.logo" :alt="info.name" sizes="(min-width: 900px) 420px, 70vw" eager /></h1>
        <h1 v-else class="display" :style="{ '--widest': title.widest }"><span v-for="(line, n) in title.lines" :key="n">{{ `${line} ` }}</span></h1>
      </div>
      <StandPhoto v-if="hero" class="plate" :photo="hero" sizes="(min-width: 900px) 50vw, 100vw" eager />
    </section>
    <div class="checks" aria-hidden="true" />
    <div class="counter">
      <div class="words">
        <p v-if="info.tagline" class="tagline">{{ info.tagline }}</p>
        <NuxtLink v-if="menu.sections.length" to="/menu" class="open">Apri il menu</NuxtLink>
        <p v-else>Il menu è in preparazione.</p>
      </div>
      <nav v-if="menu.sections.length" aria-label="Categorie del menu">
        <NuxtLink v-for="section in menu.sections" :key="section.id" :to="`/menu#${section.id}`" class="display"><span>{{ section.name }}</span><PhArrowRight :size="26" weight="bold" aria-hidden="true" /></NuxtLink>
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
    </div>
    <MenuSignature :menu="menu" />
  </main>
</template>

<style scoped>
.home { --edge: 20px; --tile: 10vw; container-type: inline-size; }
/* Il nome, il piatto e l'inizio del bancone stanno nella prima schermata. */
.hero { display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 20px; min-height: min(72svh, 150cqw); padding-top: max(36px, env(safe-area-inset-top)); }
.title { display: grid; flex: 1; place-items: center; }
h1.display { font-size: min(90cqw / var(--widest), 34cqw); line-height: 1.02; text-align: center; }
.logo { width: auto; height: auto; max-width: min(74vw, 320px); max-height: 180px; }
.plate { flex: none; width: 94cqw; height: 74cqw; margin-bottom: -6cqw; z-index: 1; }
.bare { min-height: 60svh; padding-bottom: 36px; }
.checks { height: 10vw; }
.counter { padding: 24px var(--edge) 12px; }
.tagline { max-width: 26ch; font-size: 1.375rem; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.open { display: grid; place-items: center; width: 100%; min-height: 62px; margin-top: 22px; border-radius: 31px; background: var(--bg); color: var(--text); font-size: 1.1875rem; font-weight: 700; text-decoration: none; transition: transform .15s ease-out; }
.open:active { transform: scale(.98); }
nav { margin: 40px 0 28px; }
nav a.display { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px 0; border-top: 2px solid; font-size: min(2.5rem, 10vw); line-height: 1.1; text-decoration: none; text-wrap: balance; }
nav a:last-child { border-bottom: 2px solid; }
nav span { min-width: 0; overflow-wrap: break-word; }
nav svg { flex: none; transition: transform .3s cubic-bezier(.2, .8, .2, 1); }
nav a:hover svg { transform: translateX(6px); }
footer { display: grid; gap: 12px; padding-bottom: 20px; }
footer li { display: flex; gap: 12px; }
footer svg { flex: none; margin-top: 10px; }
footer li > :last-child { padding: 9px 0; font-weight: 600; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; }
footer a { text-underline-offset: 4px; }
.note { white-space: pre-line; }

@media (min-width: 900px) {
  .home { --edge: 48px; --tile: 4vw; }
  .hero { position: relative; min-height: min(78svh, 860px); }
  h1.display { font-size: min(84cqw / var(--widest), 34svh, 24cqw); }
  .hero .plate { width: 60cqw; height: min(40cqw, 46svh); margin-bottom: -2.4vw; }
  .logo { max-width: 460px; max-height: 26svh; }
  .checks { height: 4vw; }
  .counter { display: grid; grid-template-columns: 1fr 1fr; gap: 0 80px; padding-block: 56px 28px; }
  .tagline { font-size: 1.75rem; }
  .open { width: max-content; padding: 0 40px; }
  nav { grid-row: span 2; margin: 0; }
  nav a.display { font-size: 2.75rem; }
  footer { align-content: end; }
}
@media (prefers-reduced-motion: no-preference) {
  .plate { animation: drop .7s cubic-bezier(.3, 0, .7, 1) backwards; transform-origin: 50% 100%; }
}
@keyframes drop {
  from { transform: translateY(-70svh) rotate(-6deg); animation-timing-function: cubic-bezier(.5, 0, .9, .6); }
  58% { transform: none; }
  68% { transform: scale(1.05, .92); }
  84% { transform: scale(.98, 1.03); }
}
</style>
