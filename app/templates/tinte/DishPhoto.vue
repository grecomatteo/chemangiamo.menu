<script setup lang="ts">
import type { Photo } from '#shared/types'

/**
 * Il piatto sul colore. Senza sfondo si appoggia com'è; una foto normale entra in un cerchio.
 * Quelli tondi visti dall'alto girano mentre si scorre.
 */
defineProps<{ photo: Photo, alt?: string, sizes?: string, eager?: boolean }>()
</script>

<template>
  <div class="dish-photo" :class="photo.shape">
    <MenuPhoto :photo="photo" :alt="alt" :sizes="sizes" :eager="eager" />
  </div>
</template>

<style scoped>
.piena { overflow: clip; border-radius: 50%; }
img { width: 100%; height: 100%; object-fit: cover; }
.ritaglio img { object-fit: contain; object-position: var(--stand, 50% 100%); }

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .tonda img { animation: spin linear both; animation-timeline: view(); }
  }
}
@keyframes spin { from { rotate: -50deg; } to { rotate: 50deg; } }
</style>
