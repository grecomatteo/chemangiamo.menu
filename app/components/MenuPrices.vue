<script setup lang="ts">
import { formatPrice } from '#shared/price'
import type { MenuItem } from '#shared/types'

defineProps<{ item: MenuItem }>()
</script>

<template>
  <ul v-if="item.prices.length || item.soldOut" class="prices">
    <li v-for="price in item.prices" :key="price.label"><span v-if="price.label">{{ price.label }}</span> <b>{{ formatPrice(price.cents) }}</b></li>
    <li v-if="item.soldOut" class="sold">Esaurito</li>
  </ul>
</template>

<style scoped>
.prices { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 18px; }
span { font-size: .9375rem; color: var(--muted); }
b { font-size: 1.375rem; font-weight: 800; letter-spacing: -.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sold { align-self: center; padding: 3px 12px; border-radius: 20px; background: var(--text); font-size: .875rem; font-weight: 700; color: var(--bg); }
</style>
