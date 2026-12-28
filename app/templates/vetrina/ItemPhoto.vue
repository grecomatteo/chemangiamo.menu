<script setup lang="ts">
import type { MenuItem } from '#shared/types'

/** Foto del piatto. Senza foto resta l'iniziale del ristorante, grande e tenue. */
defineProps<{ item: MenuItem, initial: string, sizes: string, eager?: boolean }>()
</script>

<template>
  <div class="photo">
    <MenuPhoto v-if="item.photo" :photo="item.photo" :alt="item.name" :sizes="sizes" :eager="eager" />
    <span v-else aria-hidden="true">{{ initial }}</span>
  </div>
</template>

<style scoped>
.photo { position: relative; flex: none; aspect-ratio: 4 / 3; overflow: hidden; background: var(--tint); container-type: inline-size; }
img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
span { position: absolute; right: -4cqw; bottom: -26cqw; font: 800 112cqw/1 var(--font-heading); color: color-mix(in srgb, var(--accent) 16%, var(--tint)); user-select: none; }
</style>
