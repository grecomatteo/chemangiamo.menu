<script setup lang="ts">
import { PhDotsSixVertical, PhForkKnife } from '@phosphor-icons/vue'
import { formatPrice } from '#shared/price'
import type { AdminItem } from '#shared/types'

/** I piatti di una sezione: riordino, "esaurito" con un tocco, apertura della scheda. */
const { sectionId, items, sortable } = defineProps<{ sectionId: string, items: AdminItem[], sortable: boolean }>()
const { data, load, send } = useAdmin()
const { show } = useToast()

function patchItems(change: (items: AdminItem[]) => AdminItem[]) {
  data.value!.sections = data.value!.sections.map(section => section.id === sectionId ? { ...section, items: change(section.items) } : section)
}

async function save(url: string, body: object, done?: string) {
  try {
    await send(url, 'PUT', body)
    if (done) show(done)
  }
  catch (error) {
    show(errorText(error))
    // Torna a mostrare ciò che è davvero salvato.
    await load().catch(() => {})
  }
}

async function move(from: number, to: number) {
  if (to < 0 || to >= items.length) return
  const next = moved(items, from, to)
  patchItems(() => next)
  await save(`/api/admin/sezioni/${sectionId}/ordine`, { ids: next.map(item => item.id) })
}
const list = useTemplateRef('list')
useSortable(() => list.value, move)

async function setAvailable(item: AdminItem, available: boolean) {
  patchItems(all => all.map(other => other.id === item.id ? { ...other, soldOut: !available } : other))
  await save(`/api/admin/piatti/${item.id}/esaurito`, { soldOut: !available }, available ? `${item.name}: di nuovo disponibile` : `${item.name}: esaurito`)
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
      <NuxtLink :to="`/admin/piatto/${item.id}`" class="open">
        <span class="thumb"><MenuPhoto v-if="item.photo" :photo="item.photo" sizes="48px" /><PhForkKnife v-else :size="18" aria-hidden="true" /></span>
        <span class="text">
          <span class="name">{{ item.name }}</span>
          <span class="meta">
            <span v-if="item.prices.length">{{ priceText(item) }}</span>
            <span v-if="!item.visible">Nascosto</span>
            <span v-if="item.allergens === null" class="todo">Allergeni da indicare</span>
          </span>
        </span>
      </NuxtLink>
      <div class="stock">
        <AdminSwitchField :model-value="!item.soldOut" :label="`${item.name} disponibile`" hide-label @update:model-value="setAvailable(item, $event)" />
        <span aria-hidden="true">{{ item.soldOut ? 'Esaurito' : 'Disponibile' }}</span>
      </div>
    </li>
  </ul>
</template>

<style scoped>
li { display: flex; align-items: center; gap: 4px; padding-right: 12px; border-top: 1px solid var(--line); background: var(--surface); }
.handle { width: 36px; height: 56px; cursor: grab; touch-action: none; color: #878d91; }
.open { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; padding: 10px 8px 10px 4px; text-decoration: none; }
.open:first-child { padding-left: 16px; }
.open:hover .name { text-decoration: underline; text-underline-offset: 3px; }
.thumb { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 6px; background: var(--page); color: #878d91; overflow: hidden; }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.text { min-width: 0; display: grid; }
.name { font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
.meta { display: flex; flex-wrap: wrap; gap: 0 10px; font-size: .875rem; color: var(--muted); font-variant-numeric: tabular-nums; }
.todo { color: #7a5600; }
.off .thumb, .off .name { opacity: .6; }
.stock { flex: none; width: 68px; display: grid; justify-items: center; font-size: .75rem; color: var(--muted); }
.stock :deep(.switch) { min-height: 34px; }
.sortable-ghost { opacity: .4; }
</style>
