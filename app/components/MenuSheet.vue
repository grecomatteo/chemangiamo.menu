<script setup lang="ts">
import { PhX } from '@phosphor-icons/vue'

/** Pannello dal basso. Si chiude con la X, trascinandolo giù, toccando fuori o con "indietro" sul telefono. */
const { open } = defineProps<{ open: boolean, title: string }>()
const emit = defineEmits<{ close: [] }>()

const dialog = useTemplateRef('dialog')
const id = useId()
// Aprirlo aggiunge un passo alla cronologia, così "indietro" chiude il pannello e non esce dal menu.
const STEP = 'menuSheet'

watch(() => open, async (now) => {
  if (!now) return dialog.value?.close()
  dragged.value = 0
  await nextTick()
  if (dialog.value?.open) return
  dialog.value?.showModal()
  // Chiudendo si resta dove si era o si va al piatto scelto: il browser non deve rimettere la pagina com'era.
  history.scrollRestoration = 'manual'
  history.pushState({ ...history.state, [STEP]: true }, '')
})

function requestClose() {
  if (history.state?.[STEP]) history.back()
  else emit('close')
}
function onPopState() {
  if (open) emit('close')
}
onMounted(() => window.addEventListener('popstate', onPopState))
onBeforeUnmount(() => window.removeEventListener('popstate', onPopState))
defineExpose({ requestClose })

const dragged = ref(0)
let start: number | null = null
function onDown(event: PointerEvent) {
  if ((event.target as HTMLElement).closest('button')) return
  start = event.clientY
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}
function onMove(event: PointerEvent) {
  if (start !== null) dragged.value = Math.max(0, event.clientY - start)
}
function onUp() {
  if (start === null) return
  start = null
  if (dragged.value > 90) requestClose()
  else dragged.value = 0
}
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="id" @cancel.prevent="requestClose" @click.self="requestClose">
    <div v-if="open" class="panel" :style="dragged ? { transform: `translateY(${dragged}px)`, transition: 'none' } : undefined">
      <div class="head" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp">
        <h2 :id="id">{{ title }}</h2>
        <button type="button" aria-label="Chiudi" @click="requestClose"><PhX :size="20" weight="bold" aria-hidden="true" /></button>
      </div>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
dialog { position: fixed; inset: 0; width: 100%; max-width: none; height: 100dvh; max-height: none; padding: 0; border: 0; overflow: hidden; background: transparent; color: inherit; }
dialog[open] { display: flex; align-items: flex-end; justify-content: center; }
dialog::backdrop { background: rgb(0 0 0 / .6); }
.panel { display: flex; flex-direction: column; width: 100%; max-width: 560px; max-height: 88dvh; border-radius: 28px 28px 0 0; background: color-mix(in srgb, var(--text) 6%, var(--bg)); }
.head { display: flex; flex: none; align-items: flex-start; gap: 12px; padding: 20px 12px 8px 20px; touch-action: none; }
h2 { flex: 1; min-width: 0; padding-top: 6px; font-family: var(--font-heading); font-size: 1.5rem; font-weight: 800; letter-spacing: -.02em; overflow-wrap: break-word; }
.head button { display: grid; flex: none; place-items: center; width: 44px; height: 44px; border-radius: 50%; }

@media (min-width: 640px) {
  dialog[open] { align-items: center; padding: 24px; }
  .panel { border-radius: 28px; }
}
@media (prefers-reduced-motion: no-preference) {
  .panel { animation: rise .28s cubic-bezier(.2, .8, .2, 1); transition: transform .2s ease-out; }
  dialog::backdrop { animation: fade .2s ease-out; }
}
@keyframes rise { from { transform: translateY(40px); opacity: 0; } }
@keyframes fade { from { opacity: 0; } }
</style>
