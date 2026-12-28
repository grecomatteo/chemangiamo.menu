<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()

const message = computed(() => {
  if (error.statusCode === 410) return { title: 'Menu non disponibile', text: 'Al momento questo menu non è attivo. Chiedi al personale del locale.' }
  if (error.statusCode === 404) return { title: 'Pagina non trovata', text: 'Controlla l’indirizzo o inquadra di nuovo il QR code.' }
  return { title: 'Qualcosa non ha funzionato', text: 'Riprova tra qualche istante.' }
})
useHead({ title: () => message.value.title, meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <main class="error">
    <h1>{{ message.title }}</h1>
    <p>{{ message.text }}</p>
  </main>
</template>

<style scoped>
.error { min-height: 100dvh; display: grid; align-content: center; gap: 8px; padding: 24px; max-width: 32rem; margin-inline: auto; font-family: system-ui, sans-serif; }
h1 { font-size: 1.75rem; font-weight: 700; }
</style>
