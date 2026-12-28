<script setup lang="ts">
const checked = defineModel<boolean>({ required: true })
const { label, hideLabel = false } = defineProps<{ label: string, hideLabel?: boolean }>()
</script>

<template>
  <label class="switch">
    <span :class="{ 'sr-only': hideLabel }">{{ label }}</span>
    <input v-model="checked" type="checkbox" role="switch">
  </label>
</template>

<style scoped>
.switch { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 44px; cursor: pointer; font-weight: 600; }
input { appearance: none; flex: none; width: 48px; height: 28px; border-radius: 14px; background: var(--field-line); position: relative; cursor: pointer; transition: background-color .15s; }
input::after { content: ""; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; transition: translate .15s; }
input:checked { background: var(--ok); }
input:checked::after { translate: 20px 0; }
</style>
