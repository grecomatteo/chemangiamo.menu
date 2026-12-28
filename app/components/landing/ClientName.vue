<script setup lang="ts">
import type { Client } from '~/landing/content'

/** Il nome del locale con il suo carattere. Prende il colore del testo e una dimensione ottica uguale per tutti. */
const { client, size = 1 } = defineProps<{ client: Client, size?: number }>()

const style = computed(() => {
  // I nomi lunghi non devono sembrare più grandi di quelli corti: si pareggia l'area, non l'altezza.
  const width = Math.sqrt(client.width / client.height) * 70 * size
  const image = `url("/landing/${client.image}-nome.${client.logo}")`
  return { width: `${width}px`, aspectRatio: `${client.width} / ${client.height}`, maskImage: image, WebkitMaskImage: image }
})
</script>

<template>
  <span class="client-name" role="img" :aria-label="client.name" :style="style" />
</template>

<style scoped>
.client-name { display: block; flex: none; max-width: 100%; background: currentcolor; mask-repeat: no-repeat; mask-size: contain; -webkit-mask-repeat: no-repeat; -webkit-mask-size: contain; }
@media (forced-colors: active) { .client-name { background: CanvasText; forced-color-adjust: none; } }
</style>
