<script setup lang="ts">
import { PhArrowLeft } from '@phosphor-icons/vue'
import { readPastedMenu } from '#shared/pastedMenu'
import { formatPrice } from '#shared/price'

definePageMeta({ layout: 'admin', middleware: 'admin', focus: true })
const { send } = useAdmin()
const { show } = useToast()
const text = ref('')
const sections = computed(() => readPastedMenu(text.value))
const total = computed(() => sections.value.reduce((sum, section) => sum + section.items.length, 0))
const withoutPrice = computed(() => sections.value.flatMap(section => section.items).filter(item => item.cents === null).length)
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
    <header>
      <NuxtLink to="/admin" class="icon-btn" aria-label="Torna al menu"><PhArrowLeft :size="22" /></NuxtLink>
      <h1>Incolla un menu intero</h1>
    </header>
    <form class="form" @submit.prevent="save">
      <div class="field">
        <label for="text">Testo del menu</label>
        <textarea id="text" v-model="text" class="input" :placeholder="example" maxlength="60000" spellcheck="false" />
        <p class="hint">Copialo da un PDF o da Word. Lascia una riga vuota prima di ogni categoria; se una categoria non viene riconosciuta, metti # davanti. Foto, allergeni e altri formati si aggiungono dopo.</p>
      </div>
      <section v-if="total" aria-label="Anteprima">
        <h2>Controlla prima di aggiungere</h2>
        <p v-if="withoutPrice" class="notice">{{ withoutPrice === 1 ? '1 piatto è senza prezzo.' : `${withoutPrice} piatti sono senza prezzo.` }}</p>
        <div v-for="(section, i) in sections" :key="i" class="group">
          <h3>{{ section.name }}</h3>
          <ul>
            <li v-for="(item, j) in section.items" :key="j">
              <span class="text">{{ item.name }}<span v-if="item.description" class="hint">{{ item.description }}</span></span>
              <span class="price">{{ item.cents === null ? 'Senza prezzo' : formatPrice(item.cents) }}</span>
            </li>
          </ul>
        </div>
      </section>
      <div class="savebar">
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn primary" :disabled="busy || !total">{{ busy ? 'Salvataggio…' : total ? `Aggiungi ${total} ${total === 1 ? 'piatto' : 'piatti'}` : 'Aggiungi' }}</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
header { display: flex; align-items: center; gap: 4px; margin: -4px 0 18px -10px; }
.icon-btn { color: var(--ink); }
textarea.input { min-height: 240px; }
section { display: grid; gap: 14px; }
.group { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
h3 { padding: 12px 16px; font-weight: 700; }
li { display: flex; justify-content: space-between; gap: 16px; padding: 10px 16px; border-top: 1px solid var(--line); }
.text { min-width: 0; overflow-wrap: anywhere; }
.text .hint { display: block; }
.price { flex: none; font-variant-numeric: tabular-nums; }
.savebar { flex-wrap: wrap; }
.savebar .error { flex-basis: 100%; }
</style>
