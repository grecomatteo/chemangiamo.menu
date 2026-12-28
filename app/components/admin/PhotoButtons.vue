<script setup lang="ts">
import { PhCamera, PhImage } from '@phosphor-icons/vue'
import type { Photo } from '#shared/types'

/** Scatta o scegli una foto e la carica. Il tasto "Scatta" serve: molti Android dalla scelta dei file non aprono più la fotocamera. */
const busy = defineModel<boolean>('busy', { default: false })
const { label, camera = true } = defineProps<{ label: string, camera?: boolean }>()
const emit = defineEmits<{ photo: [photo: Photo], error: [message: string] }>()

async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  emit('error', '')
  busy.value = true
  try {
    emit('photo', await $fetch<Photo>('/api/admin/foto', {
      method: 'POST', body: await shrinkPhoto(file), headers: { 'Content-Type': 'application/octet-stream' }, timeout: 60_000,
    }))
  }
  catch (e) {
    emit('error', errorText(e, 'Foto non caricata: la rete non ha risposto. Riprova.'))
  }
  finally {
    input.value = ''
    busy.value = false
  }
}
</script>

<template>
  <!-- Senza HEIC nell'elenco, l'iPhone converte da solo la foto in JPEG. -->
  <label v-if="camera" class="btn camera" :class="{ off: busy }">
    <input class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" :disabled="busy" @change="upload">
    <PhCamera :size="20" aria-hidden="true" />Scatta<span class="sr-only"> una foto: {{ label }}</span>
  </label>
  <label class="btn" :class="{ off: busy }">
    <input class="sr-only" type="file" accept="image/jpeg,image/png,image/webp" :disabled="busy" @change="upload">
    <PhImage :size="20" aria-hidden="true" />{{ busy ? 'Caricamento…' : 'Scegli' }}<span class="sr-only"> una foto</span><span class="sr-only">: {{ label }}</span>
  </label>
</template>

<style scoped>
.btn { position: relative; cursor: pointer; }
.off { opacity: .55; cursor: default; }
.btn:focus-within { outline: 2px solid var(--ink); outline-offset: 2px; }
.camera { display: none; }
@media (pointer: coarse) { .camera { display: inline-flex; } }
</style>
