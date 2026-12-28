<script setup lang="ts">
import { PhX } from '@phosphor-icons/vue'
import { ALLERGENS, TAGS } from '#shared/allergens'
import { formatPrice } from '#shared/price'
import type { MenuItem } from '#shared/types'

const { item } = defineProps<{ item: MenuItem | null }>()
const emit = defineEmits<{ close: [] }>()

const dialog = useTemplateRef('dialog')
const panel = useTemplateRef('panel')

// Aprire la scheda aggiunge un passo alla cronologia: "indietro" sul telefono la chiude, senza uscire dal menu.
const STEP = 'vetrinaSheet'

watch(() => item, async (current) => {
  if (!current) return dialog.value?.close()
  dragged.value = 0
  await nextTick()
  if (dialog.value?.open) return
  dialog.value?.showModal()
  panel.value?.scrollTo(0, 0)
  history.pushState({ ...history.state, [STEP]: true }, '')
})

function requestClose() {
  if (history.state?.[STEP]) history.back()
  else emit('close')
}
function onPopState() {
  if (item) emit('close')
}
onMounted(() => window.addEventListener('popstate', onPopState))
onBeforeUnmount(() => window.removeEventListener('popstate', onPopState))

const dragged = ref(0)
let dragStart: number | null = null
function onDragStart(event: PointerEvent) {
  if ((event.target as HTMLElement).closest('button')) return
  dragStart = event.clientY
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}
function onDragMove(event: PointerEvent) {
  if (dragStart !== null) dragged.value = Math.max(0, event.clientY - dragStart)
}
function onDragEnd() {
  if (dragStart === null) return
  dragStart = null
  if (dragged.value > 90) requestClose()
  else dragged.value = 0
}
</script>

<template>
  <dialog ref="dialog" aria-labelledby="vetrina-sheet-title" @cancel.prevent="requestClose" @click.self="requestClose">
    <div v-if="item" ref="panel" class="panel" :style="dragged ? { transform: `translateY(${dragged}px)`, transition: 'none' } : undefined">
      <div class="bar" @pointerdown="onDragStart" @pointermove="onDragMove" @pointerup="onDragEnd" @pointercancel="onDragEnd">
        <span class="grip" aria-hidden="true" />
        <button type="button" class="close" aria-label="Torna al menu" @click="requestClose">
          <span><PhX :size="20" weight="bold" aria-hidden="true" /></span>
        </button>
      </div>

      <div class="content">
        <MenuPhoto v-if="item.photo" :key="item.photo.id" class="photo" :photo="item.photo" :alt="item.name" sizes="(min-width: 512px) 476px, 100vw" eager />
        <h2 id="vetrina-sheet-title">{{ item.name }}</h2>
        <p v-if="item.description" class="description">{{ item.description }}</p>
        <p v-if="item.soldOut" class="sold-out">Oggi è esaurito.</p>

        <dl v-if="item.prices.length" class="prices">
          <div v-for="price in item.prices" :key="price.label">
            <dt>{{ price.label || 'Prezzo' }}</dt>
            <dd>{{ formatPrice(price.cents) }}</dd>
          </div>
        </dl>

        <ul v-if="item.tags.length" class="pills">
          <li v-for="tag in item.tags" :key="tag">{{ TAGS[tag] }}</li>
        </ul>

        <h3>Allergeni</h3>
        <ul v-if="item.allergens?.length" class="pills">
          <li v-for="key in item.allergens" :key="key">{{ ALLERGENS[key] }}</li>
        </ul>
        <p v-else class="description">
          {{ item.allergens
            ? 'Non contiene nessuno dei 14 allergeni da indicare per legge.'
            : 'Non ancora indicati per questo piatto: chiedi al personale.' }}
        </p>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
:global(html:has(.vetrina dialog[open])) { overflow: hidden; }
dialog { position: fixed; inset: 0; width: 100%; max-width: none; height: 100dvh; max-height: none; padding: 0; border: 0; overflow: hidden; background: transparent; color: inherit; }
dialog[open] { display: flex; align-items: flex-end; justify-content: center; }
dialog::backdrop { background: rgb(0 0 0 / .55); }
.panel { width: 100%; max-width: 512px; max-height: 90dvh; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; border-radius: 28px 28px 0 0; background: var(--surface); }
.bar { position: sticky; top: 0; z-index: 1; display: flex; justify-content: center; height: 52px; padding-top: 12px; background: var(--surface); touch-action: none; }
.grip { width: 44px; height: 4px; border-radius: 4px; background: var(--line); }
.close { position: absolute; top: 4px; right: 10px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; }
.close span { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: var(--tint); }
.content { padding: 0 18px max(24px, env(safe-area-inset-bottom)); }
.photo { width: 100%; height: auto; margin-bottom: 16px; border-radius: 16px; aspect-ratio: 4 / 3; object-fit: cover; background: var(--tint); }
h2 { font-family: var(--font-heading); font-size: 1.625rem; font-weight: 700; line-height: 1.2; letter-spacing: -.5px; text-transform: uppercase; overflow-wrap: anywhere; }
.description { margin-top: 8px; color: var(--muted); white-space: pre-line; }
.sold-out { margin-top: 8px; font-weight: 600; }
.prices { margin-top: 16px; padding: 8px 16px; border-radius: 16px; background: var(--accent-soft); }
.prices div { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
dt { font-size: .9375rem; font-weight: 600; }
dd { font-size: 1.625rem; font-weight: 800; line-height: 1.35; letter-spacing: -.5px; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--accent-text); }
h3 { margin-top: 18px; font-size: .9375rem; font-weight: 700; }
.pills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.prices + .pills { margin-top: 14px; }
.pills li { padding: 4px 12px; border: 1px solid var(--line); border-radius: 20px; font-size: .8125rem; }

@media (min-width: 640px) {
  dialog[open] { align-items: center; padding: 24px; }
  .panel { border-radius: 28px; }
  .grip { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .panel { animation: rise .28s cubic-bezier(.2, .8, .2, 1); transition: transform .2s ease-out; }
  dialog::backdrop { animation: fade .2s ease-out; }
}
@keyframes rise { from { transform: translateY(40px); opacity: 0; } }
@keyframes fade { from { opacity: 0; } }
</style>
