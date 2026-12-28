<script setup lang="ts">
import { PhArrowSquareOut, PhCaretDown, PhCaretUp, PhClipboardText, PhPencilSimple, PhPlus } from '@phosphor-icons/vue'
import type { AdminSection } from '#shared/types'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const { data, unreachable, refresh, send } = useAdmin()
const { show } = useToast()
// Un collega può aver cambiato qualcosa da un altro telefono.
onMounted(refresh)

const search = ref('')
const sections = computed(() => {
  const all = data.value?.sections ?? []
  const text = search.value.trim().toLowerCase()
  if (!text) return all
  return all.map(section => ({ ...section, items: section.items.filter(item => item.name.toLowerCase().includes(text)) }))
    .filter(section => section.items.length)
})
const total = computed(() => data.value?.sections.reduce((sum, section) => sum + section.items.length, 0) ?? 0)

const dialogOpen = ref(false)
const confirming = ref(false)
const busy = ref(false)
const error = ref('')
const form = reactive({ id: '', name: '', description: '', visible: true, count: 0 })

function edit(section?: AdminSection) {
  Object.assign(form, section
    ? { id: section.id, name: section.name, description: section.description, visible: section.visible, count: section.items.length }
    : { id: '', name: '', description: '', visible: true, count: 0 })
  error.value = ''
  confirming.value = false
  dialogOpen.value = true
}

async function run(action: () => Promise<unknown>, done: string) {
  busy.value = true
  error.value = ''
  try {
    await action()
    dialogOpen.value = false
    show(done)
  }
  catch (e) {
    error.value = errorText(e)
  }
  finally {
    busy.value = false
  }
}
const save = () => run(() => {
  const { id, name, description, visible } = form
  return send(id ? `/api/admin/sezioni/${id}` : '/api/admin/sezioni', id ? 'PUT' : 'POST', { name, description, visible })
}, 'Salvato')
const remove = () => run(() => send(`/api/admin/sezioni/${form.id}`, 'DELETE'), 'Sezione eliminata')

async function moveSection(from: number, to: number) {
  const before = data.value!.sections
  const next = moved(before, from, to)
  data.value!.sections = next
  try {
    await send('/api/admin/sezioni/ordine', 'PUT', { ids: next.map(section => section.id) })
  }
  catch (e) {
    if (unreachable.value && data.value) data.value.sections = before
    show(errorText(e), true)
  }
}
</script>

<template>
  <div v-if="data" class="page">
    <header>
      <h1>Menu</h1>
      <a href="/menu" target="_blank" class="btn quiet"><PhArrowSquareOut :size="18" aria-hidden="true" />Vedi il menu</a>
    </header>
    <p v-if="data.status === 'bozza'" class="notice">Il menu è in bozza e non compare su Google. Quando è pronto, scrivici e lo mettiamo online.</p>
    <input v-if="total > 12" v-model="search" class="input" type="search" placeholder="Cerca un piatto" aria-label="Cerca un piatto">

    <p v-if="search && !sections.length" class="hint">Nessun piatto con questo nome.</p>
    <section v-for="(section, i) in sections" :key="section.id" :aria-label="section.name">
      <div class="head">
        <div class="title">
          <h2>{{ section.name }}</h2>
          <p v-if="!section.visible" class="hint">Nascosta: i clienti non la vedono</p>
        </div>
        <template v-if="!search">
          <button type="button" class="icon-btn" :disabled="i === 0" :aria-label="`Sposta su ${section.name}`" @click="moveSection(i, i - 1)"><PhCaretUp :size="20" /></button>
          <button type="button" class="icon-btn" :disabled="i === sections.length - 1" :aria-label="`Sposta giù ${section.name}`" @click="moveSection(i, i + 1)"><PhCaretDown :size="20" /></button>
        </template>
        <button type="button" class="icon-btn" :aria-label="`Modifica ${section.name}`" @click="edit(section)"><PhPencilSimple :size="20" /></button>
      </div>
      <AdminSectionItems :section-id="section.id" :items="section.items" :sortable="!search" />
      <NuxtLink v-if="!search" :to="`/admin/piatto/nuovo?sezione=${section.id}`" class="add"><PhPlus :size="18" weight="bold" aria-hidden="true" />Aggiungi piatto</NuxtLink>
    </section>

    <div v-if="!search" class="bottom">
      <button type="button" class="btn" @click="edit()"><PhPlus :size="18" aria-hidden="true" />Nuova sezione</button>
      <NuxtLink to="/admin/importa" class="btn"><PhClipboardText :size="18" aria-hidden="true" />Incolla un menu intero</NuxtLink>
    </div>

    <AdminDialog v-model="dialogOpen" :title="form.id ? 'Modifica sezione' : 'Nuova sezione'">
      <form v-if="!confirming" class="form" @submit.prevent="save">
        <div class="field">
          <label for="section-name">Nome</label>
          <input id="section-name" v-model="form.name" class="input" maxlength="80" required placeholder="Per esempio Antipasti">
        </div>
        <div class="field">
          <label for="section-text">Descrizione (facoltativa)</label>
          <textarea id="section-text" v-model="form.description" class="input" maxlength="300" />
        </div>
        <AdminSwitchField v-model="form.visible" label="Visibile nel menu" />
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="row">
          <button v-if="form.id" type="button" class="btn quiet delete" @click="confirming = true">Elimina</button>
          <button type="button" class="btn" @click="dialogOpen = false">Annulla</button>
          <button class="btn primary" :disabled="busy">Salva</button>
        </div>
      </form>
      <template v-else>
        <p>Elimini “{{ form.name }}”{{ form.count ? ` e i suoi ${form.count} piatti` : '' }}? Non si può annullare. Per toglierla solo per un po’, puoi nasconderla.</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="row">
          <button type="button" class="btn" @click="confirming = false">Indietro</button>
          <button type="button" class="btn danger" :disabled="busy" @click="remove">Elimina</button>
        </div>
      </template>
    </AdminDialog>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 20px; }
.bottom { display: flex; flex-wrap: wrap; gap: 8px; }
header { display: flex; justify-content: space-between; align-items: center; }
section { min-width: 0; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.head { display: flex; align-items: center; padding: 6px 6px 6px 16px; }
.title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.icon-btn:disabled { opacity: .3; cursor: default; }
.add { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 16px; border-top: 1px solid var(--line); font-weight: 600; text-decoration: none; }
.add:hover { background: #f7f8f8; }
.row { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
.delete { margin-right: auto; margin-left: -16px; color: var(--danger); }
</style>
