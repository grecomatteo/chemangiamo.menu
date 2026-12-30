<script setup lang="ts">
import { PhClock, PhInstagramLogo, PhMapPin, PhPhone } from '@phosphor-icons/vue'
import { fitLines, textWidth } from '#shared/lettering'
import { dividerColors } from '#shared/palette'
import { formatPrice } from '#shared/price'
import type { PublicMenu } from '#shared/types'
import SheetPhoto from './SheetPhoto.vue'
import './divisori.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const info = computed(() => menu.restaurant)
const mapUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${info.value.name}, ${info.value.address}`)}`)
const title = computed(() => fitLines(info.value.name, menu.theme.fonts.heading, { height: 0.42, max: 3 }))
const hero = computed(() => info.value.cover ?? menu.sections.flatMap(({ items }) => items.flatMap(({ photo }) => photo ?? []))[0])
/** I divisori uno dietro l'altro, con le linguette sfalsate come in un raccoglitore. Un nome lungo parte da sinistra. */
const folders = computed(() => {
  const colors = dividerColors(menu.theme)
  return menu.sections.map((section, i) => {
    const { background, text } = colors[i % colors.length]!
    const room = Math.max(0, 80 - textWidth(section.name, menu.theme.fonts.body) * 7)
    return { section, style: { '--sheet': background, '--ink': text, '--shift': `${Math.min(room, i % 3 * 29)}%` } }
  })
})
</script>

<template>
  <main class="divisori home">
    <div class="intro">
      <h1 v-if="info.logo"><MenuPhoto class="logo" :photo="info.logo" :alt="info.name" sizes="(min-width: 900px) 420px, 70vw" eager /></h1>
      <h1 v-else class="display" :style="{ '--widest': title.widest }"><span v-for="(line, n) in title.lines" :key="n">{{ `${line} ` }}</span></h1>
      <p v-if="info.tagline" class="tagline">{{ info.tagline }}</p>
      <NuxtLink v-if="menu.sections.length" to="/menu" class="open">Apri il menu</NuxtLink>
      <p v-else>Il menu è in preparazione.</p>
    </div>
    <div class="binder" :class="{ bare: !hero }">
      <div v-if="hero" class="photo" :style="folders[0]?.style"><SheetPhoto :photo="hero" sizes="(min-width: 900px) 56vw, 100vw" eager /></div>
      <nav v-if="folders.length" aria-label="Categorie del menu">
        <NuxtLink v-for="{ section, style } in folders" :key="section.id" :to="`/menu#${section.id}`" class="folder" :style="style"><span class="sheet-color">{{ section.name }}</span></NuxtLink>
      </nav>
    </div>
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
.home { --edge: 22px; min-height: 100dvh; overflow-x: clip; container-type: inline-size; }
.intro { padding: max(40px, env(safe-area-inset-top)) var(--edge) 28px; }
h1.display { font-size: min((100cqw - 2 * var(--edge)) / var(--widest), 26cqw); }
.logo { width: auto; height: auto; max-width: min(74vw, 320px); max-height: 150px; }
.tagline { max-width: 28ch; margin-top: 16px; font-size: 1.25rem; line-height: 1.35; text-wrap: balance; }
.open { display: grid; place-items: center; min-height: 58px; margin-top: 24px; border-radius: 12px; background: var(--text); color: var(--bg); font-size: 1.125rem; font-weight: 700; text-decoration: none; transition: transform .15s ease-out; }
.open:active { transform: scale(.98); }
.photo { height: min(78cqw, 46svh); }
/* Ogni divisorio copre quello di prima e ne lascia vedere una striscia. */
nav { position: relative; margin-top: -52px; }
.bare nav { margin-top: 12px; }
.folder { position: relative; display: block; height: 62px; text-decoration: none; }
.folder span { position: absolute; z-index: 1; top: 0; left: var(--shift); overflow: hidden; max-width: calc(100% - var(--shift)); height: 53px; padding: 0 22px; border-radius: 14px 14px 0 0; font-size: 1.1875rem; font-weight: 700; line-height: 54px; white-space: nowrap; text-overflow: ellipsis; transition: transform .25s cubic-bezier(.2, .8, .2, 1); }
.folder::after { content: ''; position: absolute; top: 52px; right: 0; left: 0; height: 64px; background: var(--sheet); }
.folder:last-child { height: 116px; }
.folder:focus-visible { outline: 0; }
.folder:focus-visible span { outline: 3px solid; outline-offset: -6px; }
footer { display: grid; gap: 12px; padding: 32px var(--edge) 24px; }
footer li { display: flex; gap: 12px; }
footer svg { flex: none; margin-top: 11px; }
footer li > :last-child { padding: 10px 0; font-weight: 600; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; }
footer a { text-underline-offset: 4px; }
footer p { color: var(--muted); }
.note { white-space: pre-line; }

@media (hover: hover) { .folder:hover span { transform: translateY(-8px); } }
@media (min-width: 900px) {
  .home { --edge: 56px; display: grid; grid-template-columns: 44fr 56fr; grid-template-rows: 1fr auto auto; }
  .intro { align-self: center; padding-block: 64px 24px; }
  h1.display { font-size: min((44cqw - 2 * var(--edge)) / var(--widest), 13cqw); }
  .tagline { font-size: 1.5rem; }
  .open { width: max-content; padding: 0 40px; }
  /* Il raccoglitore riempie la metà destra, dall'alto in basso. */
  .binder { grid-area: 1 / 2 / 4 / 3; display: flex; flex-direction: column; min-height: 100dvh; }
  .photo { flex: 1 0 40svh; height: 0; }
  .bare { justify-content: flex-end; }
  .folder { height: 72px; }
  .folder span { padding: 0 32px; font-size: 1.375rem; }
  .folder::after { height: 74px; }
  .folder:last-child { height: 126px; }
}
</style>
