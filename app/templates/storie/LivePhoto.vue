<script setup lang="ts">
import type { Photo } from '#shared/types'

/**
 * Foto che si assesta piano quando un elemento che la contiene prende la classe `playing`, poi resta ferma.
 *
 * Con `extend` la foto non riempie lo spazio a forza, perché taglierebbe il piatto: sta in mezzo, sopra
 * il posto del testo (`--room`), e prosegue oltre i bordi con la sua immagine riflessa e sfocata.
 * Una foto nata per le storie, in 9:16, riempie invece tutto lo schermo, senza sfumature.
 */
const { photo, alt = '', extend = false } = defineProps<{ photo: Photo, alt?: string, sizes: string, eager?: boolean, extend?: boolean }>()
const beyond = computed(() => extend && photo.width / photo.height > .6)
</script>

<template>
  <div class="live" :class="{ extend: beyond }" :style="{ '--ratio': photo.width / photo.height }">
    <div class="box">
      <div v-if="beyond" class="beyond" aria-hidden="true"><MenuPhoto v-for="part in 3" :key="part" :photo="photo" :sizes="sizes" /></div>
      <MenuPhoto class="photo" :photo="photo" :alt="alt" :sizes="sizes" :eager="eager" />
    </div>
  </div>
</template>

<style scoped>
.live { position: absolute; inset: 0; overflow: hidden; container-type: size; }
.box { position: absolute; inset: 0; }
.live img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

.extend .box { --free: calc(100cqh - var(--room, 0px)); --height: min(var(--free), max(var(--fill, 120cqw), 100cqw / var(--ratio))); inset: calc((var(--free) - var(--height)) * var(--align, .5)) 0 auto; height: var(--height); }
.extend .photo { -webkit-mask-image: linear-gradient(transparent, #000 var(--fade-in, 14%) var(--fade-out, 84%), transparent); mask-image: linear-gradient(transparent, #000 var(--fade-in, 14%) var(--fade-out, 84%), transparent); }
/* Disegnata piccola e poi ingrandita: così la sfocatura costa poco anche ai telefoni economici. */
.beyond { position: absolute; inset: 43.75% 43.2%; filter: blur(6px) saturate(1.2) brightness(.8); transform: scale(8); }
/* Riflette e allunga solo il bordo, di solito il tavolo: del piatto non deve comparire una seconda copia. Più larga dello schermo, così la sfocatura non scurisce i lati. */
.beyond img:nth-child(1) { transform: scale(1.5, -5); transform-origin: 50% 0; }
.beyond img:nth-child(2) { transform: scale(1.5, -5); transform-origin: 50% 100%; }

/*
 * Il piatto si posa: arriva appena più vicino e ruotato, e in un secondo è fermo. La curva parte piano perché
 * lo scorrimento dura mezzo secondo e il movimento deve vedersi all'arrivo. Uscendo, la foto torna pronta
 * quando ormai non si vede più.
 */
@media (prefers-reduced-motion: no-preference) {
  .box { --start: scale(1.08) rotate(1.5deg); transform: var(--start); transition: transform 0s .8s; }
  .playing .box { transform: none; transition: transform 1.6s cubic-bezier(.3, .6, .2, 1); }
  @starting-style { .playing .box { transform: var(--start); } }
}
</style>
