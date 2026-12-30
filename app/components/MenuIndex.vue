<script setup lang="ts">
import { PhMagnifyingGlass } from '@phosphor-icons/vue'
import { formatPrice } from '#shared/price'
import type { MenuItem, MenuSection } from '#shared/types'

/** Tutto il menu in un pannello, con la ricerca. Toccando un piatto si chiude e dice dove andare. */
const { open, sections } = defineProps<{ open: boolean, sections: MenuSection[] }>()
const emit = defineEmits<{ close: [], pick: [id: string] }>()

const sheet = useTemplateRef('sheet')
const query = ref('')
const found = computed(() => searchSections(sections, query.value))
/** Miniature solo dove le hanno quasi tutti, così i nomi restano allineati. */
const mostlyPhotos = (items: MenuItem[]) => items.filter(({ photo }) => photo).length * 2 > items.length
let picked: string | undefined
function pick(id: string) {
  picked = id
  sheet.value?.requestClose()
}
// Si va al piatto solo a pannello chiuso: finché è aperto la pagina sotto è ferma.
watch(() => open, async (now) => {
  query.value = ''
  const id = picked
  picked = undefined
  await nextTick()
  if (!now && id) emit('pick', id)
})
</script>

<template>
  <MenuSheet ref="sheet" :open="open" title="Tutto il menu" @close="emit('close')">
    <label class="field">
      <PhMagnifyingGlass :size="20" aria-hidden="true" />
      <input v-model="query" type="search" enterkeyhint="search" autocomplete="off" placeholder="Piatto o ingrediente" aria-label="Cerca nel menu">
    </label>
    <div class="results">
      <p v-if="!found.length">Nessun piatto con “{{ query }}”.</p>
      <section v-for="group in found" :key="group.id">
        <h3>{{ group.name }}</h3>
        <ul>
          <li v-for="item in group.items" :key="item.id">
            <button type="button" @click="pick(item.id)">
              <span v-if="mostlyPhotos(group.items)" class="thumb"><MenuPhoto v-if="item.photo" :class="item.photo.shape" :photo="item.photo" sizes="48px" /></span>
              <span class="result">{{ item.name }}</span>
              <span v-if="item.prices.length" class="from">{{ item.prices.length > 1 ? 'da ' : '' }}{{ formatPrice(Math.min(...item.prices.map(({ cents }) => cents))) }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  </MenuSheet>
</template>

<style scoped>
.field { display: flex; flex: none; align-items: center; gap: 12px; margin: 4px 20px 8px; padding: 0 16px; border-radius: 14px; background: color-mix(in srgb, var(--text) 12%, var(--bg)); }
.field:focus-within { outline: 2px solid var(--text); }
.field svg { flex: none; color: var(--muted); }
.field input { width: 100%; height: 50px; border: 0; background: none; outline: none; }
.field input::-webkit-search-cancel-button { display: none; }
.field input::placeholder { color: var(--muted); opacity: 1; }
/* Altezza fissa: scrivendo, l'elenco si accorcia ma il campo resta fermo. */
.results { height: 88dvh; overflow-y: auto; overscroll-behavior: contain; padding: 0 20px max(24px, env(safe-area-inset-bottom)); }
h3 { position: sticky; top: 0; z-index: 1; padding: 12px 0 8px; background: color-mix(in srgb, var(--text) 6%, var(--bg)); font-size: 1.0625rem; font-weight: 800; }
button { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 60px; text-align: left; }
.thumb { flex: none; width: 48px; height: 48px; overflow: hidden; border-radius: 12px; background: color-mix(in srgb, var(--text) 12%, var(--bg)); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
/* Un piatto già ritagliato si vede intero. */
.thumb img:not(.piena) { padding: 3px; object-fit: contain; }
.result { flex: 1; min-width: 0; font-weight: 600; line-height: 1.3; overflow-wrap: break-word; }
.from { flex: none; font-variant-numeric: tabular-nums; color: var(--muted); }
</style>
