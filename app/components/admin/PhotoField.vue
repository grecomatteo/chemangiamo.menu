<script setup lang="ts">
import { PhCamera, PhTrash } from '@phosphor-icons/vue'
import type { Photo } from '#shared/types'

const photo = defineModel<Photo | null>({ required: true })
const busy = defineModel<boolean>('busy', { default: false })
const { label, hint = '', contain = false } = defineProps<{ label: string, hint?: string, contain?: boolean }>()

const id = useId()
const error = ref('')

async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  error.value = ''
  busy.value = true
  try {
    photo.value = await $fetch<Photo>('/api/admin/foto', {
      method: 'POST', body: await shrinkPhoto(file), headers: { 'Content-Type': 'application/octet-stream' },
    })
  }
  catch (e) {
    error.value = errorText(e)
  }
  finally {
    input.value = ''
    busy.value = false
  }
}
</script>

<template>
  <div class="field">
    <span class="legend">{{ label }}</span>
    <div class="photo">
      <div class="preview" :class="{ contain, busy }">
        <MenuPhoto v-if="photo" :photo="photo" sizes="160px" />
        <PhCamera v-else :size="28" aria-hidden="true" />
      </div>
      <div class="actions">
        <!-- Senza HEIC nell'elenco, l'iPhone converte da solo la foto in JPEG. -->
        <input :id="id" class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" :disabled="busy" @change="upload">
        <label :for="id" class="btn">{{ busy ? 'Caricamento…' : photo ? 'Cambia foto' : 'Aggiungi foto' }}<span class="sr-only">: {{ label }}</span></label>
        <button v-if="photo && !busy" type="button" class="btn quiet" @click="photo = null"><PhTrash :size="18" aria-hidden="true" />Togli</button>
      </div>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.photo { display: flex; gap: 16px; align-items: center; }
.preview { flex: none; display: grid; place-items: center; width: 112px; height: 112px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--muted); overflow: hidden; }
.preview img { width: 100%; height: 100%; object-fit: cover; }
.preview.contain img { object-fit: contain; padding: 8px; background: #b9bdbf; }
.preview.busy { opacity: .5; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
label.btn { cursor: pointer; }
input:focus-visible + label { outline: 2px solid var(--ink); outline-offset: 2px; }
</style>
