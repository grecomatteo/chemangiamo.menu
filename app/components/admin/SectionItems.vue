<script setup lang="ts">
import { PhCamera, PhDotsSixVertical, PhPencilSimple } from '@phosphor-icons/vue'
import { formatPrice } from '#shared/price'
import type { AdminItem } from '#shared/types'

/** I piatti di una sezione: riordino, "esaurito" con un tocco, apertura della scheda. */
const { sectionId, items, sortable } = defineProps<{ sectionId: string, items: AdminItem[], sortable: boolean }>()
const { data, unreachable, send } = useAdmin()
const { show } = useToast()

function patchItems(change: (items: AdminItem[]) => AdminItem[]) {
  data.value!.sections = data.value!.sections.map(section => section.id === sectionId ? { ...section, items: change(section.items) } : section)
}

async function save(url: string, body: object, undo: () => void, done?: string) {
  try {
    await send(url, 'PUT', body)
    if (done) show(done)
  }
  catch (error) {
    // Con la rete, `send` ha già riletto il menu vero; senza, si annulla qui ciò che non è salvato.
    if (unreachable.value && data.value) undo()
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
  await save(`/api/admin/piatti/${item.id}/esaurito`, { soldOut: !available }, () => mark(available), available ? `${item.name}: di nuovo disponibile` : `${item.name}: esaurito`)
}

// Una finestra sola per tutta la sezione. L'elenco si aggiorna, quindi si ricorda il piatto e non una sua copia.
const chosen = ref('')
const chosenItem = computed(() => items.find(item => item.id === chosen.value))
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
    <li v-for="(item, i) in items" :key="item.id" data-row :class="{ off: !item.visible }">
      <button
        v-if="sortable" type="button" class="icon-btn handle" data-handle
        :aria-label="`Sposta ${item.name}: trascina o usa le frecce`"
        @keydown.up.prevent="move(i, i - 1)" @keydown.down.prevent="move(i, i + 1)"
      >
        <PhDotsSixVertical :size="22" />
      </button>
      <NuxtLink v-if="item.photo" :to="`/admin/piatto/${item.id}`" class="thumb" tabindex="-1" aria-hidden="true"><MenuPhoto :photo="item.photo" sizes="52px" /></NuxtLink>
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
  <AdminPriceDialog v-if="chosenItem" v-model="priceOpen" :item="chosenItem" />
  <AdminPhotoDialog v-if="chosenItem" v-model="photoOpen" :item="chosenItem" />
</template>

<style scoped>
li { display: flex; align-items: center; gap: 4px; padding-right: 12px; border-top: 1px solid var(--line); background: var(--surface); }
.handle { width: 36px; height: 56px; cursor: grab; touch-action: none; color: #878d91; }
.thumb { flex: none; display: grid; place-items: center; width: 52px; height: 52px; margin-right: 8px; padding: 0; border: 0; border-radius: 8px; background: var(--page); color: var(--muted); overflow: hidden; }
.thumb:first-child { margin-left: 16px; }
.thumb.empty { border: 1px dashed var(--field-line); }
.thumb.empty:hover { background: #e7e9e9; color: var(--ink); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.text { flex: 1; min-width: 0; display: grid; justify-items: start; padding: 4px 0; }
.name { justify-self: stretch; padding: 8px 0 2px; font-weight: 600; line-height: 1.3; text-decoration: none; overflow-wrap: anywhere; }
.name:hover { text-decoration: underline; text-underline-offset: 3px; }
.price { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; margin-left: -10px; padding: 0 10px; border: 0; border-radius: 8px; background: none; color: var(--ink); font-size: .9375rem; text-align: left; font-variant-numeric: tabular-nums; }
.price:hover { background: #e7e9e9; }
.price svg { flex: none; color: var(--muted); }
.meta { display: flex; flex-wrap: wrap; gap: 0 10px; padding-bottom: 6px; font-size: .875rem; color: var(--muted); }
.todo { color: #7a5600; }
.off .thumb, .off .name { opacity: .6; }
.stock { flex: none; width: 68px; display: grid; justify-items: center; font-size: .75rem; color: var(--muted); }
.stock :deep(.switch) { min-height: 34px; }
.sortable-ghost { opacity: .4; }
</style>
