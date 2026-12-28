<script setup lang="ts">
import { PhEye, PhEyeSlash } from '@phosphor-icons/vue'

const value = defineModel<string>({ required: true })
const { id, autocomplete, minlength = undefined } = defineProps<{ id: string, autocomplete: string, minlength?: number }>()
const shown = ref(false)
</script>

<template>
  <div class="password">
    <input :id="id" v-model="value" class="input" :type="shown ? 'text' : 'password'" :autocomplete="autocomplete" :minlength="minlength" autocapitalize="off" spellcheck="false" required>
    <button type="button" class="icon-btn" :aria-label="shown ? 'Nascondi la password' : 'Mostra la password'" :aria-pressed="shown" @click="shown = !shown">
      <component :is="shown ? PhEyeSlash : PhEye" :size="20" />
    </button>
  </div>
</template>

<style scoped>
.password { position: relative; }
.input { padding-right: 48px; }
.icon-btn { position: absolute; right: 1px; top: 1px; }
</style>
