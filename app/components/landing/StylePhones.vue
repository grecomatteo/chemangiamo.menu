<script setup lang="ts">
import type { Style } from '~/landing/content'

/** Copertina e menu della demo di un template, dentro due telefoni. */
defineProps<{ look: Style }>()
</script>

<template>
  <div class="phones" role="img" :aria-label="`Copertina e menu di ${look.place} di esempio, con il template ${look.name}`">
    <img v-for="screen in ['copertina', 'menu']" :key="screen" :src="`/landing/${look.image}-${screen}.webp`" width="520" height="1125" alt="" loading="lazy">
  </div>
</template>

<style scoped>
.phones { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(12px, 2vw, 24px); align-items: start; width: 100%; max-width: 560px; }
img { width: 100%; height: auto; border: clamp(5px, .6vw, 8px) solid var(--ink); border-radius: clamp(24px, 3vw, 40px); background: var(--ink); }
img + img { margin-top: 18%; }
</style>
