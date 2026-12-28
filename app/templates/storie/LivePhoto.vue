<script setup lang="ts">
import type { Photo } from '#shared/types'

/**
 * Foto con un leggero movimento, che parte quando un elemento che la contiene ha la classe `playing`.
 * In uno spazio alto, una foto orizzontale non si ritaglia troppo: resta quasi intera in alto
 * (`--frame-top`, `--frame-height`) e intorno sfuma nei suoi stessi colori. Con `fill` riempie sempre.
 */
const { photo, alt = '', fill } = defineProps<{ photo: Photo, alt?: string, sizes: string, eager?: boolean, fill?: boolean }>()
const framed = computed(() => !fill && photo.width / photo.height >= .9)
</script>

<template>
  <div class="live" :class="{ framed }">
    <img v-if="framed" class="ambient" :src="photoUrl(photo, 480)" alt="" decoding="async">
    <div class="frame">
      <div class="camera">
        <MenuPhoto :photo="photo" :alt="alt" :sizes="sizes" :eager="eager" />
        <div class="near" aria-hidden="true"><MenuPhoto :photo="photo" :sizes="sizes" :eager="eager" /></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.live, .frame, .camera, .near { position: absolute; inset: 0; }
.live, .frame { overflow: hidden; }
img { width: 100%; height: 100%; object-fit: cover; }
.ambient { position: absolute; inset: 0; filter: blur(28px) saturate(1.2); transform: scale(1.3); opacity: .75; }
.framed .frame { inset: var(--frame-top, 0) 0 auto; height: var(--frame-height, 100%); -webkit-mask-image: var(--frame-mask); mask-image: var(--frame-mask); }
.framed .camera { inset: 0 -9%; --pan: 5.5%; }
.near { -webkit-mask-image: radial-gradient(ellipse 56% 52% at 50% 50%, #000 35%, transparent); mask-image: radial-gradient(ellipse 56% 52% at 50% 50%, #000 35%, transparent); }

/*
 * Si muove come una ripresa a mano: la camera si sposta e gira piano, e il centro del piatto si avvicina
 * poco più dello sfondo. I due tempi diversi nascondono la ripetizione. Solo transform: ci pensa la
 * scheda grafica, anche sui telefoni economici.
 */
@media (prefers-reduced-motion: no-preference) {
  .camera { --pan: 2%; transform: scale(1.07); }
  .playing .camera { animation: camera 14s ease-in-out infinite; }
  .playing .near { animation: near 5.5s ease-in-out infinite alternate; }
  .paused .camera, .paused .near { animation-play-state: paused; }
}
@keyframes camera {
  0%, 100% { transform: scale(1.07); }
  25% { transform: translate3d(calc(var(--pan) * -1), 1%, 0) scale(1.1) rotate(1.4deg); }
  50% { transform: translate3d(0, -1.6%, 0) scale(1.17) rotate(-.4deg); }
  75% { transform: translate3d(var(--pan), 1%, 0) scale(1.1) rotate(-1.4deg); }
}
@keyframes near { to { transform: scale(1.05); } }
</style>
