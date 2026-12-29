<script setup lang="ts">
import type { Photo } from '#shared/types'

/**
 * Foto con un leggero movimento, che parte quando un elemento che la contiene ha la classe `playing`.
 * Il centro della foto, cioè il piatto, resta sempre in mezzo: la camera si sposta solo di poco.
 *
 * Con `extend` la foto non riempie lo spazio a forza, perché taglierebbe il piatto: sta in mezzo, sopra
 * il posto del testo (`--room`), e prosegue oltre i bordi con la sua immagine riflessa e sfocata.
 */
const { photo, alt = '' } = defineProps<{ photo: Photo, alt?: string, sizes: string, eager?: boolean, extend?: boolean }>()
</script>

<template>
  <div class="live" :class="{ extend }" :style="{ '--ratio': photo.width / photo.height }">
    <div class="box">
      <div v-if="extend" class="beyond" aria-hidden="true"><MenuPhoto v-for="part in 3" :key="part" :photo="photo" :sizes="sizes" /></div>
      <div class="frame">
        <div class="camera">
          <MenuPhoto :photo="photo" :alt="alt" :sizes="sizes" :eager="eager" />
          <div class="near" aria-hidden="true"><MenuPhoto :photo="photo" :sizes="sizes" :eager="eager" /></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.live { position: absolute; inset: 0; overflow: hidden; container-type: size; }
.box { position: absolute; inset: 0; }
.frame { position: absolute; inset: 0; overflow: hidden; container-type: size; }
/* Larga quanto la foto intera a tutta altezza, e centrata. */
.camera { --width: max(100cqw, calc(100cqh * var(--ratio))); --hidden: calc((var(--width) - 100cqw) / 2); --pan: min(var(--hidden), 4cqw); position: absolute; top: 0; left: calc(var(--hidden) * -1); width: var(--width); height: 100%; }
.near { position: absolute; inset: 0; -webkit-mask-image: radial-gradient(ellipse 50% 52% at 50% 50%, #000 35%, transparent); mask-image: radial-gradient(ellipse 50% 52% at 50% 50%, #000 35%, transparent); }
img { width: 100%; height: 100%; object-fit: cover; }

.extend .box { --free: calc(100cqh - var(--room, 0px)); --height: min(var(--free), max(var(--fill, 120cqw), 106cqw / var(--ratio))); inset: calc((var(--free) - var(--height)) * var(--align, .5)) 0 auto; height: var(--height); }
.extend .frame { -webkit-mask-image: linear-gradient(transparent, #000 var(--fade-in, 14%) var(--fade-out, 84%), transparent); mask-image: linear-gradient(transparent, #000 var(--fade-in, 14%) var(--fade-out, 84%), transparent); }
/* Disegnata piccola e poi ingrandita: così la sfocatura costa poco anche ai telefoni economici. */
.beyond { position: absolute; inset: 43.75% 43.2%; filter: blur(6px) saturate(1.2) brightness(.8); transform: scale(8); }
.beyond img { position: absolute; inset: 0; }
/* Riflette e allunga solo il bordo, di solito il tavolo: del piatto non deve comparire una seconda copia. Più larga dello schermo, così la sfocatura non scurisce i lati. */
.beyond img:nth-child(1) { transform: scale(1.5, -5); transform-origin: 50% 0; }
.beyond img:nth-child(2) { transform: scale(1.5, -5); transform-origin: 50% 100%; }

/*
 * Si muove come una ripresa a mano: la camera si sposta e gira piano, e il centro del piatto si avvicina
 * poco più dello sfondo. I due tempi diversi nascondono la ripetizione. Solo transform: ci pensa la
 * scheda grafica, anche sui telefoni economici.
 */
@media (prefers-reduced-motion: no-preference) {
  .camera { transform: scale(1.03); }
  .playing .camera { animation: camera 16s ease-in-out infinite; }
  .playing .near { animation: near 5.5s ease-in-out infinite alternate; }
  .paused .camera, .paused .near { animation-play-state: paused; }
}
@keyframes camera {
  0%, 100% { transform: scale(1.03); }
  25% { transform: translate3d(calc(var(--pan) * -1), .5%, 0) scale(1.04) rotate(.6deg); }
  50% { transform: translate3d(0, -.8%, 0) scale(1.08) rotate(-.3deg); }
  75% { transform: translate3d(var(--pan), .5%, 0) scale(1.04) rotate(-.6deg); }
}
@keyframes near { to { transform: scale(1.045); } }
</style>
