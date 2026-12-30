<script setup lang="ts">
import { styleOf, venues } from '~/landing/content'
import type { TemplateKey } from '#shared/theme'

/** "Ho una pizzeria": si sceglie il tipo di locale ed esce lo stile consigliato, con un'alternativa. */
const emit = defineEmits<{ suggest: [template: TemplateKey], pick: [template: TemplateKey] }>()
const place = ref(0)
const venue = computed(() => venues[place.value]!)
</script>

<template>
  <div class="finder">
    <label><span>Ho</span>
      <select v-model="place" @change="emit('suggest', venue.best)">
        <option v-for="({ name }, i) in venues" :key="name" :value="i">{{ name }}</option>
      </select>
    </label>
    <div aria-live="polite">
      <p class="lead">Ti consigliamo <button type="button" @click="emit('pick', venue.best)">{{ styleOf(venue.best).name }}</button>. {{ venue.why }}</p>
      <p>{{ venue.when }}, guarda <button type="button" @click="emit('pick', venue.other)">{{ styleOf(venue.other).name }}</button>.</p>
    </div>
  </div>
</template>

<style scoped>
.finder { display: grid; gap: 20px; max-width: 620px; }
label { display: flex; align-items: baseline; gap: .35em; font-size: clamp(1.5rem, 2.6vw, 2.125rem); font-weight: 600; letter-spacing: -.02em; }
select {
  flex: 0 1 auto; min-width: 0; min-height: 52px; padding: 0 1.3em 0 0; border: 0; border-bottom: 3px solid; border-radius: 0; appearance: none; field-sizing: content; cursor: pointer; text-overflow: ellipsis;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 12'%3E%3Cpath d='M2 2l8 8 8-8' fill='none' stroke='%2316130d' stroke-width='3'/%3E%3C/svg%3E") right 50% / .65em no-repeat;
  color: inherit; font: inherit; letter-spacing: inherit;
}
option { font-size: 1rem; }
p + p { margin-top: 10px; }
p button { display: inline; padding: 6px 0; border: 0; background: none; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .2em; cursor: pointer; }
</style>
