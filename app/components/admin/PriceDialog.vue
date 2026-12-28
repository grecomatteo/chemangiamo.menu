<script setup lang="ts">
import type { AdminItem } from '#shared/types'

/** Cambia solo il prezzo, senza aprire tutta la scheda del piatto. */
const open = defineModel<boolean>({ required: true })
/** `next`: il piatto dopo, per cambiare molti prezzi di fila. */
const { item, next = undefined } = defineProps<{ item: AdminItem, next?: AdminItem }>()
const emit = defineEmits<{ next: [id: string] }>()
const { send } = useAdmin()
const { show } = useToast()
const rows = ref<PriceRow[]>([])
const busy = ref(false)
const error = ref('')

watch([open, () => item.id], () => {
  if (!open.value) return
  rows.value = toPriceRows(item.prices)
  error.value = ''
}, { immediate: true })

async function save(goOn = false) {
  const following = goOn ? next?.id : undefined
  error.value = ''
  busy.value = true
  try {
    const prices = readPriceRows(rows.value)
    const { name } = item
    await send(`/api/admin/piatti/${item.id}`, 'PUT', { prices })
    if (following) emit('next', following)
    else open.value = false
    show(`${name}: prezzo salvato`)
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
    <form class="form" @submit.prevent="save()">
      <AdminPricesField :key="item.id" v-model="rows" autofocus />
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="dialog-actions">
        <button v-if="next" type="button" class="btn" :disabled="busy" @click="save(true)">Salva e continua</button>
        <button class="btn primary" :disabled="busy">{{ busy ? 'Salvataggio…' : 'Salva' }}</button>
      </div>
      <p v-if="next" class="hint">Continua con {{ next.name }}.</p>
    </form>
  </AdminDialog>
</template>
