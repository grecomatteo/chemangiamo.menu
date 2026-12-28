<script setup lang="ts">
import type { Photo } from '#shared/types'

/** Foto del cliente nella misura giusta per lo schermo. `sizes` è la larghezza a cui viene mostrata. */
const { photo, alt = '', sizes = '100vw', eager = false } = defineProps<{
  photo: Photo
  alt?: string
  sizes?: string
  eager?: boolean
}>()

const srcset = computed(() => PHOTO_WIDTHS
  .filter((width, i) => i === 0 || PHOTO_WIDTHS[i - 1]! < photo.width)
  .map(width => `${photoUrl(photo, width)} ${Math.min(width, photo.width)}w`).join(', '))
</script>

<template>
  <img
    :src="photoUrl(photo, 960)"
    :srcset="srcset"
    :sizes="sizes"
    :width="photo.width"
    :height="photo.height"
    :alt="alt"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
  >
</template>
