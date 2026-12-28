<script setup lang="ts">
import { PhArrowLeft } from '@phosphor-icons/vue'
import { TAG_KEYS, TAGS } from '#shared/allergens'
import { parsePrice, priceToInput } from '#shared/price'
import type { ItemInput } from '#shared/schemas'

definePageMeta({ layout: 'admin', middleware: 'admin', focus: true })
const { data, send } = useAdmin()
const { show } = useToast()
const route = useRoute()

const isNew = route.params.id === 'nuovo'
const current = data.value?.sections.flatMap(section => section.items).find(item => item.id === route.params.id)
if (!isNew && !current) throw createError({ statusCode: 404, fatal: true })
if (isNew && !data.value?.sections.length) await navigateTo('/admin')

const form = reactive({
  sectionId: current?.sectionId
    ?? data.value?.sections.find(section => section.id === route.query.sezione)?.id ?? data.value?.sections[0]?.id ?? '',
  name: current?.name ?? '',
  description: current?.description ?? '',
  prices: isNew ? [{ label: '', price: '' }] : current!.prices.map(({ label, cents }) => ({ label, price: priceToInput(cents) })),
  allergens: current?.allergens ?? null,
  tags: [...current?.tags ?? []],
  photo: current?.photo ?? null,
  visible: current?.visible ?? true,
  available: !current?.soldOut,
})
const uploading = ref(false)
const busy = ref(false)
const error = ref('')
const confirming = ref(false)
const saved = ref(JSON.stringify(form))
const dirty = computed(() => JSON.stringify(form) !== saved.value)

function toInput(): ItemInput {
  const prices = form.prices.filter(row => row.price.trim() || row.label.trim()).map((row) => {
    const cents = parsePrice(row.price)
    if (cents === null) throw new Error(row.price.trim() ? `“${row.price}” non è un prezzo. Scrivi per esempio 8,50.` : `Manca il prezzo di “${row.label}”.`)
    return { label: row.label.trim(), cents }
  })
  if (prices.length > 1 && prices.some(price => !price.label)) throw new Error('Con più prezzi, dai un nome a ognuno: per esempio Calice e Bottiglia.')
  return {
    sectionId: form.sectionId, name: form.name, description: form.description, prices, allergens: form.allergens,
    tags: form.tags, photoId: form.photo?.id ?? null, visible: form.visible, soldOut: !form.available,
  }
}

async function finish(action: () => Promise<unknown>, done: string) {
  busy.value = true
  error.value = ''
  try {
    await action()
    saved.value = JSON.stringify(form)
    show(done)
    await navigateTo('/admin')
  }
  catch (e) {
    error.value = e instanceof Error && !('statusCode' in e) ? e.message : errorText(e)
    confirming.value = false
  }
  finally {
    busy.value = false
  }
}
const save = () => finish(async () => {
  const input = toInput()
  await send(isNew ? '/api/admin/piatti' : `/api/admin/piatti/${route.params.id}`, isNew ? 'POST' : 'PUT', input)
}, 'Salvato')
const remove = () => finish(() => send(`/api/admin/piatti/${route.params.id}`, 'DELETE'), 'Piatto eliminato')

onBeforeRouteLeave(() => !dirty.value || !data.value || window.confirm('Esci senza salvare le modifiche?'))
const warn = (event: BeforeUnloadEvent) => dirty.value && event.preventDefault()
onMounted(() => window.addEventListener('beforeunload', warn))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))
</script>

<template>
  <div>
    <header>
      <NuxtLink to="/admin" class="icon-btn" aria-label="Torna al menu"><PhArrowLeft :size="22" /></NuxtLink>
      <h1>{{ isNew ? 'Nuovo piatto' : 'Modifica piatto' }}</h1>
    </header>
    <form class="form" @submit.prevent="save">
      <AdminPhotoField v-model="form.photo" v-model:busy="uploading" label="Foto" />
      <div class="field">
        <label for="name">Nome</label>
        <input id="name" v-model="form.name" class="input" maxlength="120" required>
      </div>
      <div class="field">
        <label for="description">Descrizione</label>
        <textarea id="description" v-model="form.description" class="input" maxlength="600" placeholder="Ingredienti principali" />
      </div>
      <AdminPricesField v-model="form.prices" />
      <AdminAllergensField v-model="form.allergens" />
      <fieldset>
        <legend class="legend">Caratteristiche</legend>
        <label v-for="key in TAG_KEYS" :key="key" class="check"><input v-model="form.tags" type="checkbox" :value="key">{{ TAGS[key] }}</label>
      </fieldset>
      <div class="field">
        <label for="section">Sezione</label>
        <select id="section" v-model="form.sectionId" class="input">
          <option v-for="section in data?.sections" :key="section.id" :value="section.id">{{ section.name }}</option>
        </select>
      </div>
      <div>
        <AdminSwitchField v-model="form.available" label="Disponibile" />
        <p class="hint">Se lo spegni, il piatto resta nel menu con la scritta “Esaurito”.</p>
      </div>
      <div>
        <AdminSwitchField v-model="form.visible" label="Visibile nel menu" />
        <p class="hint">Se lo spegni, i clienti non lo vedono più.</p>
      </div>
      <button v-if="!isNew" type="button" class="btn danger delete" @click="confirming = true">Elimina piatto</button>
      <div class="savebar">
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn primary" :disabled="busy || uploading">{{ busy ? 'Salvataggio…' : 'Salva' }}</button>
      </div>
    </form>
    <AdminDialog v-model="confirming" title="Eliminare il piatto?">
      <p>“{{ current?.name }}” viene eliminato per sempre. Se manca solo per un po’, segnalo come esaurito o nascondilo.</p>
      <div class="row">
        <button type="button" class="btn" @click="confirming = false">Annulla</button>
        <button type="button" class="btn danger" :disabled="busy" @click="remove">Elimina</button>
      </div>
    </AdminDialog>
  </div>
</template>

<style scoped>
header { display: flex; align-items: center; gap: 4px; margin: -4px 0 18px -10px; }
.icon-btn { color: var(--ink); }
.check { display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; }
.check input { width: 20px; height: 20px; accent-color: var(--ink); }
.delete { justify-self: start; }
.savebar { flex-wrap: wrap; }
.savebar .error { flex-basis: 100%; }
.row { display: flex; justify-content: flex-end; gap: 8px; }
</style>
