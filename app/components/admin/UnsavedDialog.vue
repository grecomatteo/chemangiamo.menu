<script setup lang="ts">
const { guard } = defineProps<{ guard: ReturnType<typeof useUnsaved> }>()
</script>

<template>
  <AdminDialog :model-value="guard.asking" title="Uscire senza salvare?" @update:model-value="$event || guard.choose(false)">
    <p>Le modifiche fatte qui andranno perse.</p>
    <div class="dialog-actions">
      <button type="button" class="btn danger" @click="guard.choose(true)">Esci</button>
      <button type="button" class="btn primary" @click="guard.choose(false)">Resta qui</button>
    </div>
  </AdminDialog>
</template>
