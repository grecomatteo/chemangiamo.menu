<script setup lang="ts">
import { PhCamera, PhDotsSixVertical, PhPencilSimple } from '@phosphor-icons/vue'
import { formatPrice } from '#shared/price'
import type { AdminItem } from '#shared/types'

/** I piatti di una sezione: riordino, "esaurito" con un tocco, apertura della scheda. */
const { sectionId, items, sortable, touched = '' } = defineProps<{ sectionId: string, items: AdminItem[], sortable: boolean, touched?: string }>()
const { data, send } = useAdmin()
const { show } = useToast()

function patchItems(change: (items: AdminItem[]) => AdminItem[]) {
  data.value!.sections = data.value!.sections.map(section => section.id === sectionId ? { ...section, items: change(section.items) } : section)
}

async function save(url: string, body: object, undo: () => void, done?: string) {
  try {
    await send(url, 'PUT', body, undo)
    if (done) show(done)
  }
  catch (error) {
    show(errorText(error), true)
  }
}

async function move(from: number, to: number) {
  if (to < 0 || to >= items.length) return
  const before = items
  const next = moved(items, from, to)
  patchItems(() => next)
  await save(`/api/admin/sezioni/${sectionId}/ordine`, { ids: next.map(item => item.id) }, () => patchItems(() => before))
}
const list = useTemplateRef('list')
useSortable(() => list.value, move)

async function setAvailable(item: AdminItem, available: boolean) {
  const mark = (soldOut: boolean) => patchItems(all => all.map(other => other.id === item.id ? { ...other, soldOut } : other))
  mark(!available)
  await save(`/api/admin/piatti/${item.id}`, { soldOut: !available }, () => mark(available), available ? `${item.name}: di nuovo disponibile` : `${item.name}: esaurito`)
}

// Una finestra sola per tutta la sezione. L'elenco si aggiorna, quindi si ricorda il piatto e non una sua copia.
const chosen = ref('')
const chosenItem = computed(() => items.find(item => item.id === chosen.value))
const nextItem = computed(() => items[items.findIndex(item => item.id === chosen.value) + 1])
const priceOpen = ref(false)
const photoOpen = ref(false)
async function choose(item: AdminItem, what: 'price' | 'photo') {
  chosen.value = item.id
  await nextTick()
  if (what === 'price') priceOpen.value = true
  else photoOpen.value = true
}
const priceText = (item: AdminItem) => item.prices.map(price => formatPrice(price.cents)).join(' / ')
</script>

<template>
  <ul ref="list">
    <li v-for="(item, i) in items" :id="`piatto-${item.id}`" :key="item.id" data-row :class="{ off: !item.visible, sold: item.soldOut, touched: item.id === touched }">
      <button
        v-if="sortable" type="button" class="icon-btn handle" data-handle
        :aria-label="`Sposta ${item.name}: trascina o usa le frecce`"
        @keydown.up.prevent="move(i, i - 1)" @keydown.down.prevent="move(i, i + 1)"
      >
        <PhDotsSixVertical :size="22" />
      </button>
      <NuxtLink v-if="item.photo" :to="`/admin/piatto/${item.id}`" class="thumb" tabindex="-1" aria-hidden="true"><MenuPhoto :photo="item.photo" sizes="56px" /></NuxtLink>
      <button v-else type="button" class="thumb empty" :aria-label="`Aggiungi una foto a ${item.name}`" @click="choose(item, 'photo')"><PhCamera :size="20" /></button>
      <div class="text">
        <NuxtLink :to="`/admin/piatto/${item.id}`" class="name">{{ item.name }}</NuxtLink>
        <button type="button" class="price" :aria-label="`Cambia il prezzo di ${item.name}: ${priceText(item) || 'nessun prezzo'}`" @click="choose(item, 'price')">
          <span>{{ priceText(item) || 'Aggiungi prezzo' }}</span><PhPencilSimple :size="15" aria-hidden="true" />
        </button>
        <span v-if="!item.visible || item.allergens === null" class="meta">
          <span v-if="!item.visible">Nascosto</span>
          <span v-if="item.allergens === null" class="todo">Allergeni da indicare</span>
        </span>
      </div>
      <div class="stock">
        <AdminSwitchField :model-value="!item.soldOut" :label="`${item.name} disponibile`" hide-label @update:model-value="setAvailable(item, $event)" />
        <span aria-hidden="true">{{ item.soldOut ? 'Esaurito' : 'Disponibile' }}</span>
      </div>
    </li>
  </ul>
  <AdminPriceDialog v-if="chosenItem" v-model="priceOpen" :item="chosenItem" :next="nextItem" @next="chosen = $event" />
  <AdminPhotoDialog v-if="chosenItem" v-model="photoOpen" :item="chosenItem" />
</template>

<style scoped>
li { position: relative; display: flex; align-items: center; gap: 4px; padding-right: 12px; border-top: 1px solid var(--line); background: var(--surface); scroll-margin: 140px; }
li:last-child { border-radius: 0 0 var(--radius-m) var(--radius-m); }
.handle { width: 36px; height: 56px; cursor: grab; touch-action: none; color: var(--field-line); }
.thumb { flex: none; display: grid; place-items: center; width: 56px; height: 56px; margin-right: 8px; padding: 0; border: 0; border-radius: var(--radius-s); background: var(--page); color: var(--muted); overflow: hidden; }
.thumb:first-child { margin-left: 16px; }
.thumb.empty { border: 1px dashed var(--field-line); }
.thumb.empty:hover { color: var(--ink); background: var(--hover); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.text { flex: 1; min-width: 0; display: grid; justify-items: start; padding-bottom: 4px; }
.name { justify-self: stretch; padding: 12px 0 2px; font-weight: 600; line-height: 1.3; text-decoration: none; overflow-wrap: anywhere; }
@media (hover: hover) { .name:hover { text-decoration: underline; text-underline-offset: 3px; } }
.price { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; margin: -2px 0 -2px -10px; padding: 0 10px; border: 0; border-radius: var(--radius-s); background: none; font-size: .9375rem; text-align: left; font-variant-numeric: tabular-nums; }
.price:hover { background: var(--hover); }
.price svg { flex: none; color: var(--muted); }
.meta { display: flex; flex-wrap: wrap; gap: 0 10px; padding-bottom: 6px; font-size: var(--text-s); color: var(--muted); }
.todo { color: var(--warn-ink); }
.off .thumb, .off .name, .sold .thumb, .sold .name { opacity: .6; }
.stock { flex: none; width: 72px; display: grid; justify-items: center; font-size: .75rem; color: var(--muted); }
.stock :deep(.switch) { min-height: 34px; }
.sold .stock { color: var(--danger); font-weight: 700; }
.sortable-ghost { opacity: .4; }
.touched { animation: touched 2.4s var(--ease); }
@keyframes touched { from, 40% { background: color-mix(in srgb, var(--brand) 45%, var(--surface)); } }
</style>
