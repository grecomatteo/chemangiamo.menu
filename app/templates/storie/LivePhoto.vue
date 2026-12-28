<script setup lang="ts">
import type { Photo } from '#shared/types'

/**
 * Foto con un leggero movimento, che parte quando un elemento che la contiene ha la classe `playing`.
 * Il centro della foto, cioè il piatto, resta sempre in mezzo: la camera si sposta solo di poco.
 */
const { photo, alt = '' } = defineProps<{ photo: Photo, alt?: string, sizes: string, eager?: boolean }>()
</script>

<template>
  <div class="live" :style="{ '--ratio': photo.width / photo.height }">
    <div class="camera">
      <MenuPhoto :photo="photo" :alt="alt" :sizes="sizes" :eager="eager" />
      <div class="near" aria-hidden="true"><MenuPhoto :photo="photo" :sizes="sizes" :eager="eager" /></div>
    </div>
  </div>
</template>

<style scoped>
.live { position: absolute; inset: 0; overflow: hidden; container-type: size; }
/* Larga quanto la foto intera a tutta altezza, e centrata. */
.camera { --width: max(100cqw, calc(100cqh * var(--ratio))); --hidden: calc((var(--width) - 100cqw) / 2); --pan: min(var(--hidden), 4cqw); position: absolute; top: 0; left: calc(var(--hidden) * -1); width: var(--width); height: 100%; }
.near { position: absolute; inset: 0; -webkit-mask-image: radial-gradient(ellipse 50% 52% at 50% 50%, #000 35%, transparent); mask-image: radial-gradient(ellipse 50% 52% at 50% 50%, #000 35%, transparent); }
img { width: 100%; height: 100%; object-fit: cover; }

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
