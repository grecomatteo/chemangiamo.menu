<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
const { title } = defineProps<{ title: string }>()
const dialog = useTemplateRef('dialog')
const id = useId()
watch(open, value => value ? dialog.value?.showModal() : dialog.value?.close(), { flush: 'post' })
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="id" @close="open = false" @click.self="open = false">
    <div v-if="open" class="body">
      <h2 :id="id">{{ title }}</h2>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
dialog { width: min(440px, calc(100vw - 32px)); margin: auto; padding: 0; border: 0; border-radius: 12px; background: var(--surface); color: var(--ink); }
dialog::backdrop { background: rgb(15 17 18 / .5); }
.body { padding: 20px; display: grid; gap: 18px; }
</style>
