<script setup lang="ts">
import { PhCamera, PhTrash } from '@phosphor-icons/vue'
import type { Photo } from '#shared/types'

const photo = defineModel<Photo | null>({ required: true })
const busy = defineModel<boolean>('busy', { default: false })
const { label, hint = '', contain = false } = defineProps<{ label: string, hint?: string, contain?: boolean }>()

const error = ref('')
</script>

<template>
  <div class="field">
    <span class="legend">{{ label }}</span>
    <p v-if="hint" class="hint">{{ hint }}</p>
    <div class="photo">
      <div class="preview" :class="{ contain, busy }">
        <MenuPhoto v-if="photo" :photo="photo" sizes="160px" />
        <PhCamera v-else :size="28" aria-hidden="true" />
      </div>
      <div class="actions">
        <AdminPhotoButtons v-model:busy="busy" :label="label" :camera="!contain" @photo="photo = $event" @error="error = $event" />
        <button v-if="photo && !busy" type="button" class="btn quiet" @click="photo = null"><PhTrash :size="18" aria-hidden="true" />Togli</button>
      </div>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.photo { display: flex; gap: 16px; align-items: center; }
.preview { flex: none; display: grid; place-items: center; width: 104px; height: 104px; border-radius: var(--radius-s); border: 1px solid var(--line); background: var(--surface); color: var(--muted); overflow: hidden; }
.preview img { width: 100%; height: 100%; object-fit: cover; }
.preview.contain img { object-fit: contain; padding: 8px; background: var(--line); }
.preview.busy { opacity: .5; }
.legend, .hint { margin-bottom: 0; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
