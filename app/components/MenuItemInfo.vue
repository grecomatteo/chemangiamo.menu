<script setup lang="ts">
import { ALLERGENS, TAGS } from '#shared/allergens'
import type { MenuItem } from '#shared/types'

/** Tutto su un piatto, dentro un `MenuSheet`: ingredienti, prezzi, caratteristiche e allergeni. */
defineProps<{ item: MenuItem }>()
</script>

<template>
  <div class="sheet">
    <p v-if="item.description">{{ item.description }}</p>
    <MenuPrices :item="item" />
    <ul v-if="item.tags.length" class="pills"><li v-for="tag in item.tags" :key="tag">{{ TAGS[tag] }}</li></ul>
    <h3>Allergeni</h3>
    <ul v-if="item.allergens?.length" class="pills"><li v-for="key in item.allergens" :key="key">{{ ALLERGENS[key] }}</li></ul>
    <p v-else>
      {{ item.allergens
        ? 'Non contiene nessuno dei 14 allergeni da indicare per legge.'
        : 'Non ancora indicati per questo piatto: chiedi al personale.' }}
    </p>
  </div>
</template>

<style scoped>
.sheet { display: grid; gap: 14px; overflow-y: auto; padding: 0 20px max(28px, env(safe-area-inset-bottom)); }
p { color: var(--muted); }
h3 { margin-top: 6px; font-weight: 700; }
.pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pills li { padding: 5px 14px; border-radius: 20px; background: color-mix(in srgb, var(--text) 12%, var(--bg)); font-size: .9375rem; }
</style>
