<script setup lang="ts">
import { PhX } from '@phosphor-icons/vue'

const open = defineModel<boolean>({ required: true })
/** `locked`: un salvataggio è in corso, chiudere farebbe credere di averlo annullato. */
const { title, locked = false } = defineProps<{ title: string, locked?: boolean }>()
const dialog = useTemplateRef('dialog')
const id = useId()
watch(open, value => value ? dialog.value?.showModal() : dialog.value?.close(), { flush: 'post' })
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="id" @close="open = false" @cancel="locked && $event.preventDefault()" @click.self="open = locked">
    <div v-if="open" class="body">
      <header>
        <h2 :id="id">{{ title }}</h2>
        <button type="button" class="icon-btn" aria-label="Chiudi" :disabled="locked" @click="open = false"><PhX :size="20" /></button>
      </header>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
dialog { width: min(440px, calc(100vw - 32px)); max-height: calc(100dvh - 32px); margin: auto; padding: 0; border: 0; border-radius: var(--radius-m); background: var(--surface); color: var(--ink); overscroll-behavior: contain; }
dialog::backdrop { background: rgb(21 18 14 / .55); }
.body { padding: 16px 20px 20px; display: grid; gap: 16px; }
header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-right: -10px; }
h2 { min-width: 0; overflow-wrap: anywhere; }
@media (prefers-reduced-motion: no-preference) {
  dialog[open] { animation: enter .2s var(--ease); }
  @keyframes enter { from { opacity: 0; translate: 0 8px; } }
}
</style>
