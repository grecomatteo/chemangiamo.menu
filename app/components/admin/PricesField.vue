<script setup lang="ts">
import { PhPlus, PhX } from '@phosphor-icons/vue'

/** Prezzi come testo, così si può scrivere liberamente "8,5". Il controllo avviene al salvataggio. */
const rows = defineModel<PriceRow[]>({ required: true })
const { autofocus = false } = defineProps<{ autofocus?: boolean }>()
const first = useTemplateRef<HTMLInputElement[]>('first')
// `autofocus` del browser vale solo quando la finestra si apre, non quando si passa al piatto dopo.
onMounted(() => autofocus && first.value?.[0]?.focus())
const many = ref(rows.value.length > 1 || !!rows.value[0]?.label)

/** Toccando un prezzo si scrive subito quello nuovo. Dopo il tocco, altrimenti il browser toglie la selezione. */
function selectAll(event: FocusEvent) {
  const input = event.target as HTMLInputElement
  setTimeout(() => input.select())
}
function add() {
  if (rows.value.length) many.value = true
  rows.value.push({ label: '', price: '' })
}
function remove(index: number) {
  rows.value.splice(index, 1)
  if (rows.value.length <= 1 && !rows.value[0]?.label) many.value = false
}
</script>

<template>
  <fieldset>
    <legend class="legend">Prezzo</legend>
    <div v-for="(row, i) in rows" :key="i" class="row">
      <input v-if="many" v-model="row.label" class="input" maxlength="30" placeholder="Per esempio Calice" :aria-label="`Nome del prezzo ${i + 1}`">
      <div class="euro">
        <input ref="first" v-model="row.price" class="input" inputmode="decimal" enterkeyhint="done" placeholder="0,00" autocomplete="off" :autofocus="autofocus && i === 0" :aria-label="many ? `Prezzo ${i + 1} in euro` : 'Prezzo in euro'" @focus="selectAll">
        <span aria-hidden="true">€</span>
      </div>
      <button v-if="many" type="button" class="icon-btn" :aria-label="`Togli il prezzo ${i + 1}`" @click="remove(i)"><PhX :size="18" /></button>
    </div>
    <button v-if="rows.length < 6" type="button" class="btn quiet add" @click="add">
      <PhPlus :size="18" aria-hidden="true" />{{ rows.length ? 'Altro formato (Maxi, Bottiglia…)' : 'Aggiungi un prezzo' }}
    </button>
  </fieldset>
</template>

<style scoped>
.row { display: flex; gap: 8px; }
.row > .input { min-width: 0; }
.euro { position: relative; flex: none; width: 116px; }
.euro .input { padding-right: 32px; font-variant-numeric: tabular-nums; }
.euro span { position: absolute; right: 12px; top: 50%; translate: 0 -50%; color: var(--muted); }
.add { justify-self: start; margin-left: -12px; padding-inline: 12px; }
</style>
