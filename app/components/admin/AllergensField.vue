<script setup lang="ts">
import type { Allergen } from '#shared/allergens'
import { ALLERGEN_KEYS, ALLERGENS } from '#shared/allergens'

/** null = non ancora indicati, [] = nessuno. */
const value = defineModel<Allergen[] | null>({ required: true })

function toggle(key: Allergen) {
  const current = value.value ?? []
  const next = ALLERGEN_KEYS.filter(k => k === key ? !current.includes(k) : current.includes(k))
  value.value = next.length ? next : null
}
</script>

<template>
  <fieldset>
    <legend class="legend">Allergeni</legend>
    <p v-if="value === null" class="notice">Da indicare. Per ora sul menu c’è scritto “chiedi al personale”.</p>
    <div class="chips">
      <label v-for="key in ALLERGEN_KEYS" :key="key" class="chip">
        <input type="checkbox" class="sr-only" :checked="value?.includes(key) ?? false" @change="toggle(key)">{{ ALLERGENS[key] }}
      </label>
      <label class="chip">
        <input type="checkbox" class="sr-only" :checked="value?.length === 0" @change="value = value?.length === 0 ? null : []">Nessuno dei 14
      </label>
    </div>
  </fieldset>
</template>
