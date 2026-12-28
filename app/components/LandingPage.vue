<script setup lang="ts">
/* Segnaposto: la landing vera, con prezzi e contatti, arriva dopo logo e identità. */
useHead({ title: 'Che Mangiamo' })
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <main class="landing">
    <h1>Che Mangiamo</h1>
    <p>Menu digitali per ristoranti. Il sito è in arrivo.</p>
  </main>
</template>

<style scoped>
.landing { min-height: 100dvh; display: grid; align-content: center; gap: 8px; padding: 24px; font-family: system-ui, sans-serif; }
h1 { font-size: 2.25rem; font-weight: 700; }
</style>
