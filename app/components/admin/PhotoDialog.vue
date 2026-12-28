<script setup lang="ts">
import type { AdminItem, Photo } from '#shared/types'

/** Aggiunge la foto a un piatto dall'elenco: si salva da sola appena caricata. */
const open = defineModel<boolean>({ required: true })
const { item } = defineProps<{ item: AdminItem }>()
const { send } = useAdmin()
const { show } = useToast()
const busy = ref(false)
const saving = ref(false)
const error = ref('')
watch(open, () => error.value = '')

async function save(photo: Photo) {
  saving.value = true
  try {
    await send(`/api/admin/piatti/${item.id}`, 'PUT', { photoId: photo.id })
    open.value = false
    show('Foto aggiunta')
  }
  catch (e) {
    error.value = errorText(e)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <AdminDialog v-model="open" :title="item.name" :locked="busy || saving">
    <p class="hint">Si salva da sola appena caricata.</p>
    <div class="dialog-actions"><AdminPhotoButtons v-model:busy="busy" :label="item.name" @photo="save" @error="error = $event" /></div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </AdminDialog>
</template>
