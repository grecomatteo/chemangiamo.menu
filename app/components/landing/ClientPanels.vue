<script setup lang="ts">
import type { Client } from '~/landing/content'

/** Pannelli affiancati, uno per cliente. Quello scelto si allarga, come le lettere del marchio. */
const { items, strip = false } = defineProps<{ items: Client[], strip?: boolean }>()
const origin = useRequestURL()
const open = ref(0)
</script>

<template>
  <ul :class="{ strip }">
    <li v-for="(client, i) in items" :key="client.site" :class="{ open: open === i }" :style="{ background: client.background, color: client.color }">
      <a :href="clientUrl(client.site, origin)" @pointerenter="$event.pointerType === 'mouse' && (open = i)" @focus="open = i">
        <LandingClientName :client="client" :size=".95" />
        <span class="kind">{{ client.kind }}, {{ client.city }}</span>
        <span class="screens">
          <img :src="`/landing/${client.image}-copertina.webp`" width="520" height="1125" alt="" loading="lazy">
          <img :src="`/landing/${client.image}-menu.webp`" width="520" height="1125" alt="" loading="lazy">
        </span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
li { overflow: hidden; }
a { display: block; height: 100%; padding: 24px 20px 0; text-decoration: none; outline-offset: -6px !important; }
.client-name { min-height: 34px; mask-position: left center; -webkit-mask-position: left center; }
.kind { display: block; margin-top: 10px; font-weight: 400; }
.screens { display: flex; gap: 12px; height: 320px; margin-top: 24px; }
img { flex: none; align-self: flex-start; width: 100%; height: auto; border-radius: 9%/4.2%; box-shadow: 0 12px 32px -10px rgb(0 0 0 / .45); }
img + img { margin-top: 32px; }

@media (max-width: 899px) {
  /* Con `strip` si scorre di lato e si vede anche il menu, altrimenti due per riga con la sola copertina. */
  .strip { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .strip li { flex: none; width: 84vw; scroll-snap-align: center; }
  .strip img { width: 37vw; }
  ul:not(.strip) { display: grid; grid-template-columns: 1fr 1fr; }
  /* Si vede solo la foto: il nome è già sopra. */
  ul:not(.strip) .screens { height: auto; min-height: 0; aspect-ratio: 520 / 580; }
  ul:not(.strip) img + img { display: none; }
  ul:not(.strip) a { padding-inline: 16px; }
}
@media (min-width: 900px) {
  ul { display: flex; }
  li { flex: 1 1 0; min-width: 0; }
  li.open { flex-grow: 2.4; }
  a { padding: 32px 28px 0; }
  .screens { gap: 20px; height: 500px; margin-top: 32px; }
  ul:not(.strip) .screens { height: 400px; }
  img { width: clamp(190px, 18.5vw, 264px); }
  img + img { margin-top: 56px; opacity: 0; }
  .open img + img { opacity: 1; }
}
@media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
  li { transition: flex-grow .7s cubic-bezier(.16, 1, .3, 1); }
  img + img { transition: opacity .35s; }
}
</style>
