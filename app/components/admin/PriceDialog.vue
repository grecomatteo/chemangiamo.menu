<script setup lang="ts">
import type { AdminItem } from '#shared/types'

/** Cambia solo il prezzo, senza aprire tutta la scheda del piatto. */
const open = defineModel<boolean>({ required: true })
const { item } = defineProps<{ item: AdminItem }>()
const { send } = useAdmin()
const { show } = useToast()
const rows = ref<PriceRow[]>([])
const busy = ref(false)
const error = ref('')

watch(open, (value) => {
  if (!value) return
  rows.value = toPriceRows(item.prices)
  error.value = ''
}, { immediate: true })

async function save() {
  error.value = ''
  busy.value = true
  try {
    const prices = readPriceRows(rows.value)
    await send(`/api/admin/piatti/${item.id}`, 'PUT', { prices })
    open.value = false
    show('Prezzo salvato')
  }
  catch (e) {
    error.value = e instanceof Error && !('statusCode' in e) ? e.message : errorText(e)
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <AdminDialog v-model="open" :title="item.name" :locked="busy">
    <form class="form" @submit.prevent="save">
      <AdminPricesField v-model="rows" autofocus />
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="row">
        <button type="button" class="btn" :disabled="busy" @click="open = false">Annulla</button>
        <button class="btn primary" :disabled="busy">{{ busy ? 'Salvataggio…' : 'Salva' }}</button>
      </div>
    </form>
  </AdminDialog>
</template>

<style scoped>
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
</style>
