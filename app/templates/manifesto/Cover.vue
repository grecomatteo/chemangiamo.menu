<script setup lang="ts">
import { formatPrice } from '#shared/price'
import type { PublicMenu } from '#shared/types'
import DuoPhoto from './DuoPhoto.vue'
import { posterLines } from './poster'
import './manifesto.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const info = computed(() => menu.restaurant)
const mapUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${info.value.name}, ${info.value.address}`)}`)
const lines = computed(() => posterLines(info.value.name, menu.theme.fonts.heading, { split: true }))
/** Una parola sola, spezzata per il telefono: su schermo largo torna intera. */
const whole = computed(() => lines.value.length > 1 && !info.value.name.includes(' ') && lines.value.reduce((sum, { style }) => sum + style['--w'], 0))
</script>

<template>
  <main class="manifesto home">
    <section class="first">
      <p class="tagline">{{ info.tagline }}</p>
      <h1 v-if="info.logo"><MenuPhoto class="logo" :photo="info.logo" :alt="info.name" sizes="(min-width: 900px) 50vw, 90vw" eager /></h1>
      <h1 v-else class="poster" :class="{ whole }" :style="{ '--whole': whole || undefined }" :aria-label="info.name"><span v-for="(line, i) in lines" :key="i" :style="line.style">{{ line.text }}</span></h1>
      <NuxtLink v-if="menu.sections.length" to="/menu" class="open block turned">Apri il menu</NuxtLink>
      <p v-else>Il menu è in preparazione.</p>
    </section>
    <DuoPhoto v-if="info.cover" class="photo" :photo="info.cover" :theme="menu.theme" sizes="100vw" eager />
    <div class="last block turned">
      <nav v-if="menu.sections.length" aria-label="Categorie del menu" class="poster" :class="{ many: menu.sections.length > 8 }">
        <template v-for="(section, i) in menu.sections" :key="section.id"><NuxtLink :to="`/menu#${section.id}`">{{ section.name }}</NuxtLink>{{ i < menu.sections.length - 1 ? ', ' : '' }}</template>
      </nav>
      <footer>
        <p v-if="info.address"><a :href="mapUrl">{{ info.address }}</a></p>
        <p v-if="info.hours" class="hours">{{ keepHours(info.hours) }}</p>
        <p v-if="info.phone"><a :href="`tel:${info.phone.replace(/[^+\d]/g, '')}`">{{ info.phone }}</a></p>
        <p v-if="info.instagram"><a :href="`https://www.instagram.com/${info.instagram}/`">Instagram: {{ info.instagram }}</a></p>
        <p v-if="info.coverChargeCents">Coperto {{ formatPrice(info.coverChargeCents) }}</p>
        <p v-if="info.note" class="hours">{{ info.note }}</p>
      </footer>
    </div>
    <MenuSignature :menu="menu" />
  </main>
</template>

<style scoped>
.home { --edge: 20px; --measure: calc(100cqw - 2 * var(--edge)); container-type: inline-size; }
.first { display: flex; flex-direction: column; justify-content: space-between; gap: 28px; min-height: 100svh; padding: max(28px, env(safe-area-inset-top)) var(--edge) max(20px, env(safe-area-inset-bottom)); }
.tagline { max-width: 16ch; font-size: 1.625rem; font-weight: 700; line-height: 1.15; text-wrap: balance; }
/* Le righe toccano i bordi, ma tutte insieme lasciano posto alla frase e al pulsante. */
h1.poster > span { font-size: min(var(--measure) * .97 / var(--w), 62svh * var(--share) / .98); }
.logo { width: 100%; height: auto; max-height: 56svh; object-fit: contain; object-position: 0 50%; }
.open { display: block; padding: 22px 20px; font-size: 1.5rem; font-weight: 700; line-height: 1.1; text-align: center; text-decoration: none; }
.photo { height: min(90cqw, 80svh); }
.last { display: grid; gap: 48px; padding: 48px var(--edge) 40px; }
nav.poster { font-size: 15cqw; line-height: 1.02; overflow-wrap: break-word; }
nav.many { font-size: 10cqw; line-height: 1.1; }
nav a { text-decoration: none; }
nav a:hover { text-decoration: underline; text-decoration-thickness: .05em; text-underline-offset: .1em; }
footer { display: grid; gap: 4px; font-size: 1.25rem; font-weight: 500; line-height: 1.35; }
footer a { display: inline-block; padding: 8px 0; text-underline-offset: 4px; overflow-wrap: anywhere; }
.hours { white-space: pre-line; }

@media (min-width: 900px) {
  .home { --edge: 48px; }
  .first { padding-block: 40px; }
  .tagline { font-size: 2.25rem; }
  .open { align-self: flex-start; padding: 24px 56px; }
  h1.poster > span { font-size: min(var(--measure) * .97 / var(--w), 64svh * var(--share) / .98); }
  h1.whole > span { display: inline; font-size: min(var(--measure) * .97 / var(--whole), 64svh); }
  h1.whole { white-space: nowrap; }
  .last { grid-template-columns: 2fr 1fr; padding-block: 80px; }
  nav.poster { font-size: 8.5cqw; }
  nav.many { font-size: 5cqw; }
  footer { align-content: end; }
}
@media (prefers-reduced-motion: no-preference) {
  h1.poster > span { animation: paste .7s cubic-bezier(.2, .8, .2, 1) backwards; }
  h1.poster > span:nth-child(even) { --from: 14%; animation-delay: .08s; }
}
@keyframes paste { from { opacity: 0; transform: translateX(var(--from, -14%)); } }
</style>
