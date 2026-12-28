<script setup lang="ts">
import { PhArrowLeft } from '@phosphor-icons/vue'
import { readPastedMenu } from '#shared/pastedMenu'
import { formatPrice } from '#shared/price'
import type { Price } from '#shared/schemas'

definePageMeta({ layout: 'admin', middleware: 'admin', focus: true, wide: true })
const { data, send } = useAdmin()
const { show } = useToast()
const text = ref('')
const sections = computed(() => readPastedMenu(text.value))
const total = computed(() => sections.value.reduce((sum, section) => sum + section.items.length, 0))
const withoutPrice = computed(() => sections.value.flatMap(section => section.items).filter(item => !item.prices.length).length)
const doubles = computed(() => {
  const known = new Set(data.value?.sections.flatMap(section => section.items.map(item => item.name.toLowerCase())))
  return sections.value.flatMap(section => section.items).filter(item => known.has(item.name.toLowerCase())).length
})
const done = ref(false)
const guard = useUnsaved(() => !!text.value.trim() && !done.value)
const priceText = (item: { prices: Price[] }) => item.prices.map(({ label, cents }) => `${label} ${formatPrice(cents)}`.trim()).join(' / ') || 'Senza prezzo'
const busy = ref(false)
const error = ref('')
const example = `Antipasti
Bruschette 5,00
Pomodoro, basilico, origano

Primi
Orecchiette alle cime di rapa 11,00
Riso, patate e cozze 13,00`

async function save() {
  busy.value = true
  error.value = ''
  try {
    const { added } = await send<{ added: number }>('/api/admin/importa', 'POST', { sections: sections.value })
    done.value = true
    show(added === 1 ? '1 piatto aggiunto' : `${added} piatti aggiunti`)
    await navigateTo('/admin')
  }
  catch (e) {
    error.value = errorText(e)
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <header class="back">
      <NuxtLink to="/admin" class="icon-btn" aria-label="Torna al menu"><PhArrowLeft :size="22" /></NuxtLink>
      <h1>Incolla un menu intero</h1>
    </header>
    <form class="form" :inert="busy" @submit.prevent="save">
      <div class="columns">
        <div class="field">
          <label for="text">Testo del menu</label>
          <textarea id="text" v-model="text" class="input" :placeholder="example" maxlength="60000" spellcheck="false" />
          <ul class="hint">
            <li>Copialo da un PDF, da Word o da un messaggio.</li>
            <li>Lascia una riga vuota prima di ogni sezione. Se una sezione non viene riconosciuta, metti # davanti al nome.</li>
            <li>Foto e allergeni si aggiungono dopo.</li>
          </ul>
        </div>
        <section aria-label="Anteprima">
          <h2>{{ total ? 'Controlla prima di aggiungere' : 'Anteprima' }}</h2>
          <p v-if="!total" class="hint">Qui vedi come vengono divisi sezioni, piatti e prezzi. Non cambia nulla finché non tocchi Aggiungi.</p>
          <p v-if="doubles" class="notice">{{ doubles === 1 ? '1 piatto c’è già' : `${doubles} piatti ci sono già` }} nel menu: se continui, {{ doubles === 1 ? 'compare' : 'compaiono' }} due volte.</p>
          <p v-if="withoutPrice" class="notice">{{ withoutPrice === 1 ? '1 piatto è senza prezzo.' : `${withoutPrice} piatti sono senza prezzo.` }} Puoi aggiungerlo anche dopo.</p>
          <div v-for="(section, i) in sections" :key="i" class="card">
            <h3>{{ section.name }} <span class="hint">{{ section.items.length }}</span></h3>
            <ul>
              <li v-for="(item, j) in section.items" :key="j">
                <span class="text">{{ item.name }}<span v-if="item.description" class="hint">{{ item.description }}</span></span>
                <span class="price" :class="{ missing: !item.prices.length }">{{ priceText(item) }}</span>
              </li>
            </ul>
          </div>
        </section>
      </div>
      <div v-if="total" class="savebar">
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn primary" :disabled="busy">{{ busy ? 'Salvataggio…' : `Aggiungi ${total} ${total === 1 ? 'piatto' : 'piatti'}` }}</button>
      </div>
    </form>
    <AdminUnsavedDialog :guard="guard" />
  </div>
</template>

<style scoped>
.columns, section { display: grid; gap: 16px; align-content: start; min-width: 0; }
.columns { gap: 24px; }
textarea.input { min-height: 240px; field-sizing: fixed; }
ul.hint { display: grid; gap: 4px; padding-left: 18px; list-style: disc; }
h3 { padding: 12px 16px; font-weight: 700; }
.card li { display: flex; justify-content: space-between; gap: 16px; padding: 10px 16px; border-top: 1px solid var(--line); }
.text { min-width: 0; overflow-wrap: anywhere; }
.text .hint { display: block; }
.price { flex: none; max-width: 45%; text-align: right; font-variant-numeric: tabular-nums; }
.missing { color: var(--warn-ink); font-weight: 600; }
@media (min-width: 1100px) {
  .columns { grid-template-columns: 1fr 1fr; gap: 32px; }
  .field { position: sticky; top: 32px; align-content: start; }
  textarea.input { height: calc(100dvh - 300px); }
}
</style>
