<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <!-- L'admin ha la sua. Nei menu prende il colore del locale. -->
  <NuxtLoadingIndicator v-if="!route.path.startsWith('/admin')" color="var(--accent, #15120e)" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
