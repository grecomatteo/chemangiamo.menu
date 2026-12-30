<script setup lang="ts">
import type { Photo } from '#shared/types'

/** Il piatto in piedi sul bancone. Senza sfondo si appoggia com'è, una foto normale sta in una cornice. */
defineProps<{ photo: Photo, alt?: string, sizes?: string, eager?: boolean }>()
</script>

<template>
  <div class="stand" :class="photo.shape">
    <MenuPhoto :photo="photo" :alt="alt" :sizes="sizes" :eager="eager" />
  </div>
</template>

<style scoped>
.stand { position: relative; display: flex; align-items: flex-end; justify-content: center; }
img { position: relative; width: auto; max-width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; }
.piena img { width: min(100%, 88cqw); object-fit: cover; object-position: 50% 50%; border: 6px solid var(--text); border-radius: 28px; }
/* L'ombra dove il piatto tocca il bancone. */
.stand:not(.piena)::before { content: ''; position: absolute; right: 14%; bottom: -3%; left: 14%; height: 9%; background: radial-gradient(closest-side, rgb(0 0 0 / .5), transparent); }
</style>
