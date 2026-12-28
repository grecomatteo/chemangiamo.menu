<script setup lang="ts">
import { PhArrowLeft } from '@phosphor-icons/vue'
import { TAG_KEYS, TAGS } from '#shared/allergens'
import type { ItemInput } from '#shared/schemas'

definePageMeta({ layout: 'admin', middleware: 'admin', focus: true })
const { data, send } = useAdmin()
const touched = useState('menu-touched', () => '')
const { show } = useToast()
const route = useRoute()

const isNew = route.params.id === 'nuovo'
const current = data.value?.sections.flatMap(section => section.items).find(item => item.id === route.params.id)
// Eliminato da un altro telefono, o un vecchio indirizzo.
if (!isNew && !current) {
  show('Questo piatto non c’è più', true)
  await navigateTo('/admin', { replace: true })
}
if (isNew && !data.value?.sections.length) await navigateTo('/admin')

const form = reactive({
  sectionId: current?.sectionId
    ?? data.value?.sections.find(section => section.id === route.query.sezione)?.id ?? data.value?.sections[0]?.id ?? '',
  name: current?.name ?? '',
  description: current?.description ?? '',
  prices: toPriceRows(current?.prices ?? []),
  allergens: current?.allergens ?? null,
  tags: [...current?.tags ?? []],
  photo: current?.photo ?? null,
  visible: current?.visible ?? true,
  available: !current?.soldOut,
})
const initial: ItemInput | null = current
  ? {
      sectionId: current.sectionId, name: current.name, description: current.description, prices: current.prices, allergens: current.allergens,
      tags: current.tags, photoId: current.photo?.id ?? null, visible: current.visible, soldOut: current.soldOut,
    }
  : null
const uploading = ref(false)
const busy = ref(false)
const error = ref('')
const confirming = ref(false)
const saved = ref(JSON.stringify(form))
const dirty = computed(() => JSON.stringify(form) !== saved.value)

function toInput(): ItemInput {
  return {
    sectionId: form.sectionId, name: form.name, description: form.description, prices: readPriceRows(form.prices), allergens: form.allergens,
    tags: form.tags, photoId: form.photo?.id ?? null, visible: form.visible, soldOut: !form.available,
  }
}

async function run(action: () => Promise<unknown>) {
  busy.value = true
  error.value = ''
  try {
    await action()
  }
  catch (e) {
    error.value = e instanceof Error && !('statusCode' in e) ? e.message : errorText(e)
    confirming.value = false
  }
  finally {
    busy.value = false
  }
}
const markSaved = () => saved.value = JSON.stringify(form)

const save = (another = false) => run(async () => {
  const input = toInput()
  if (initial) await send(`/api/admin/piatti/${route.params.id}`, 'PUT', changedFields(initial, input))
  const id = initial ? String(route.params.id) : (await send<{ id: string }>('/api/admin/piatti', 'POST', input)).id
  markSaved()
  show(isNew ? `${form.name}: aggiunto` : 'Salvato')
  if (!another) {
    touched.value = id
    return navigateTo('/admin')
  }
  // Resta la sezione, che di solito è la stessa per il piatto dopo.
  Object.assign(form, { name: '', description: '', prices: toPriceRows([]), allergens: null, tags: [], photo: null, visible: true, available: true })
  round.value++
  markSaved()
})
async function saveAndAddAnother() {
  await save(true)
  if (error.value) return
  // Mentre salva il modulo è bloccato: il cursore si può spostare solo dopo.
  await nextTick()
  window.scrollTo(0, 0)
  nameInput.value?.focus()
}
const remove = () => run(async () => {
  await send(`/api/admin/piatti/${route.params.id}`, 'DELETE')
  markSaved()
  show('Piatto eliminato')
  await navigateTo('/admin')
})

/** Cambia a ogni "Salva e aggiungi un altro", per ripartire con i campi puliti. */
const round = ref(0)
const nameInput = useTemplateRef('nameInput')
const guard = useUnsaved(() => dirty.value)
// Dal computer si scrive subito; sul telefono la tastiera coprirebbe la schermata.
onMounted(() => isNew && window.matchMedia('(pointer: fine)').matches && nameInput.value?.focus())
</script>

<template>
  <div>
    <header class="back">
      <NuxtLink to="/admin" class="icon-btn" aria-label="Torna al menu"><PhArrowLeft :size="22" /></NuxtLink>
      <h1>{{ isNew ? 'Nuovo piatto' : 'Modifica piatto' }}</h1>
    </header>
    <form class="form" :inert="busy" @submit.prevent="save()">
      <AdminPhotoField v-model="form.photo" v-model:busy="uploading" label="Foto" />
      <div class="field">
        <label for="name">Nome</label>
        <input id="name" ref="nameInput" v-model="form.name" class="input" maxlength="120" required>
      </div>
      <div class="field">
        <label for="description">Descrizione</label>
        <textarea id="description" v-model="form.description" class="input" maxlength="600" placeholder="Ingredienti principali" />
      </div>
      <AdminPricesField :key="round" v-model="form.prices" />
      <AdminAllergensField v-model="form.allergens" />
      <fieldset>
        <legend class="legend">Caratteristiche</legend>
        <div class="chips">
          <label v-for="key in TAG_KEYS" :key="key" class="chip"><input v-model="form.tags" type="checkbox" class="sr-only" :value="key">{{ TAGS[key] }}</label>
        </div>
      </fieldset>
      <div class="field">
        <label for="section">Sezione</label>
        <select id="section" v-model="form.sectionId" class="input">
          <option v-for="section in data?.sections" :key="section.id" :value="section.id">{{ section.name }}</option>
        </select>
      </div>
      <div class="card switches">
        <div>
          <AdminSwitchField v-model="form.available" label="Disponibile" />
          <p class="hint">Se lo spegni, resta nel menu con la scritta “Esaurito”.</p>
        </div>
        <div>
          <AdminSwitchField v-model="form.visible" label="Visibile nel menu" />
          <p class="hint">Se lo spegni, i clienti non lo vedono.</p>
        </div>
      </div>
      <button v-if="!isNew" type="button" class="btn danger delete" @click="confirming = true">Elimina piatto</button>
      <div class="savebar">
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button v-if="isNew" type="button" class="btn" :disabled="busy || uploading || !form.name.trim()" @click="saveAndAddAnother">Salva e aggiungi altro</button>
        <button class="btn primary" :disabled="busy || uploading">{{ busy ? 'Salvataggio…' : 'Salva' }}</button>
      </div>
    </form>
    <AdminDialog v-model="confirming" title="Eliminare il piatto?" :locked="busy">
      <p>“{{ current?.name }}” viene eliminato per sempre. Se manca solo per un po’, segnalo come esaurito o nascondilo.</p>
      <div class="dialog-actions">
        <button type="button" class="btn" @click="confirming = false">Annulla</button>
        <button type="button" class="btn danger" :disabled="busy" @click="remove">Elimina</button>
      </div>
    </AdminDialog>
    <AdminUnsavedDialog :guard="guard" />
  </div>
</template>

<style scoped>
.switches > div { padding: 8px 16px 14px; }
.switches > div + div { border-top: 1px solid var(--line); }
.delete { justify-self: start; }
</style>
