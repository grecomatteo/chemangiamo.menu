<script setup lang="ts">
import { PhCaretDown, PhCaretUp, PhDotsSixVertical } from '@phosphor-icons/vue'

/** L'ordine delle sezioni, in un elenco corto: ogni spostamento si salva subito. */
const { data, send } = useAdmin()
const error = ref('')
const list = useTemplateRef('list')
useSortable(() => list.value, move)

async function move(from: number, to: number) {
  const before = data.value!.sections
  const next = moved(before, from, to)
  data.value!.sections = next
  error.value = ''
  try {
    await send('/api/admin/sezioni/ordine', 'PUT', { ids: next.map(section => section.id) }, () => data.value!.sections = before)
  }
  catch (e) {
    error.value = errorText(e)
  }
}
</script>

<template>
  <div>
    <ul ref="list">
      <li v-for="(section, i) in data?.sections" :key="section.id" data-row>
        <span class="handle" data-handle aria-hidden="true"><PhDotsSixVertical :size="22" /></span>
        <span class="name">{{ section.name }}</span>
        <button type="button" class="icon-btn" :disabled="i === 0" :aria-label="`Sposta su ${section.name}`" @click="move(i, i - 1)"><PhCaretUp :size="20" /></button>
        <button type="button" class="icon-btn" :disabled="i === data!.sections.length - 1" :aria-label="`Sposta giù ${section.name}`" @click="move(i, i + 1)"><PhCaretDown :size="20" /></button>
      </li>
    </ul>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
ul { margin-inline: -20px; }
li { display: flex; align-items: center; padding: 2px 10px; border-top: 1px solid var(--line); background: var(--surface); }
.handle { flex: none; display: grid; place-items: center; width: 40px; height: 48px; color: var(--field-line); cursor: grab; touch-action: none; }
.name { flex: 1; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
.sortable-ghost { opacity: .4; }
</style>
