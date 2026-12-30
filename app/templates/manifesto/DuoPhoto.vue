<script setup lang="ts">
import { contrast } from '#shared/theme'
import type { Theme } from '#shared/theme'
import type { Photo } from '#shared/types'

/** Foto stampata con i due colori del locale: il più scuro nelle ombre, il più chiaro nelle luci. */
const { theme } = defineProps<{ photo: Photo, theme: Theme, sizes: string, eager?: boolean }>()
const inks = computed(() => {
  const [dark, light] = [theme.colors.background, theme.colors.text].sort((a, b) => contrast(a, '#000000') - contrast(b, '#000000'))
  return { '--dark': dark, '--light': light }
})
</script>

<template>
  <div class="duo" :style="inks"><MenuPhoto :photo="photo" :sizes="sizes" :eager="eager" /></div>
</template>

<style scoped>
.duo { position: relative; overflow: clip; background: var(--light); isolation: isolate; }
.duo::after { content: ''; position: absolute; inset: 0; background: var(--dark); mix-blend-mode: screen; }
img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.15); mix-blend-mode: multiply; }
</style>
