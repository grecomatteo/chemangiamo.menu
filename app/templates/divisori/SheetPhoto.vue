<script setup lang="ts">
import type { Photo } from '#shared/types'

/** Foto larga quanto il foglio. Un piatto senza sfondo sta intero sul colore del foglio. */
defineProps<{ photo: Photo, sizes?: string, eager?: boolean }>()
</script>

<template>
  <MenuPhoto class="sheet-photo" :class="[photo.shape, { 'sheet-color': photo.shape !== 'piena' }]" :photo="photo" :sizes="sizes" :eager="eager" />
</template>

<style scoped>
.sheet-photo { width: 100%; height: 100%; object-fit: cover; }
.sheet-photo:not(.piena) { padding: 14px; object-fit: contain; }
</style>
