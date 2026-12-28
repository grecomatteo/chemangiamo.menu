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
    <p v-if="value === null" class="notice">Non ancora indicati. Sul menu appare “Allergeni: chiedi al personale”.</p>
    <div class="chips">
      <label v-for="key in ALLERGEN_KEYS" :key="key">
        <input type="checkbox" class="sr-only" :checked="value?.includes(key) ?? false" @change="toggle(key)"><span>{{ ALLERGENS[key] }}</span>
      </label>
    </div>
    <label class="none">
      <input type="checkbox" :checked="value?.length === 0" @change="value = value?.length === 0 ? null : []">
      Non contiene nessuno dei 14 allergeni
    </label>
  </fieldset>
</template>

<style scoped>
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chips label { position: relative; }
.chips span { display: grid; place-items: center; min-height: 40px; padding: 0 14px; border: 1px solid var(--field-line); border-radius: 8px; background: var(--surface); font-size: .9375rem; cursor: pointer; }
.chips input:checked + span { background: var(--ink); border-color: var(--ink); color: #fff; font-weight: 600; }
.chips input:focus-visible + span { outline: 2px solid var(--ink); outline-offset: 2px; }
.none { display: flex; gap: 10px; align-items: center; min-height: 44px; cursor: pointer; }
.none input { width: 20px; height: 20px; accent-color: var(--ink); }
</style>
