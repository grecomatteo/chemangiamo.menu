<script setup lang="ts">
import { PhArrowSquareOut, PhArrowsDownUp, PhClipboardText, PhForkKnife, PhMagnifyingGlass, PhPencilSimple, PhPlus, PhRows, PhX } from '@phosphor-icons/vue'
import type { AdminItem, AdminSection } from '#shared/types'

// Lo scorrimento lo gestiamo qui sotto: si torna dove si era.
definePageMeta({ layout: 'admin', middleware: 'admin', scrollToTop: false })
const { data, refresh, send } = useAdmin()
const { show } = useToast()

const position = useState('menu-position', () => 0)
/** Il piatto appena salvato, da ritrovare ed evidenziare. */
const touched = useState('menu-touched', () => '')
onMounted(() => {
  window.scrollTo(0, position.value)
  document.getElementById(`piatto-${touched.value}`)?.scrollIntoView({ block: 'nearest' })
  setTimeout(() => touched.value = '', 2500)
  // Un collega può aver cambiato qualcosa da un altro telefono.
  refresh()
})
onBeforeRouteLeave(() => {
  position.value = window.scrollY
})

/** Ciò che chiede attenzione. Un filtro compare solo se c'è almeno un piatto. */
const CHECKS = {
  soldOut: { label: 'Esauriti', test: (item: AdminItem) => item.soldOut },
  price: { label: 'Senza prezzo', test: (item: AdminItem) => !item.prices.length },
  allergens: { label: 'Allergeni da indicare', test: (item: AdminItem) => item.allergens === null },
  hidden: { label: 'Nascosti', test: (item: AdminItem) => !item.visible },
}
type Check = keyof typeof CHECKS
const items = computed(() => data.value?.sections.flatMap(section => section.items) ?? [])
const checks = computed(() => (Object.keys(CHECKS) as Check[])
  .map(key => ({ key, label: CHECKS[key].label, count: items.value.filter(CHECKS[key].test).length }))
  .filter(({ count }) => count))

const search = ref('')
const check = ref<Check | null>(null)
watch(checks, all => all.some(({ key }) => key === check.value) || (check.value = null))
const filtering = computed(() => !!search.value.trim() || !!check.value)
const sections = computed(() => {
  const found = searchSections<AdminItem, AdminSection>(data.value?.sections ?? [], search.value)
  const test = check.value && CHECKS[check.value].test
  return test ? found.map(section => ({ ...section, items: section.items.filter(test) })).filter(section => section.items.length) : found
})
function clear() {
  search.value = ''
  check.value = null
}

const addOpen = ref(false)
const orderOpen = ref(false)
const dialogOpen = ref(false)
const confirming = ref(false)
const busy = ref(false)
const error = ref('')
const form = reactive({ id: '', name: '', description: '', visible: true, count: 0 })

function edit(section?: AdminSection) {
  Object.assign(form, section
    ? { id: section.id, name: section.name, description: section.description, visible: section.visible, count: data.value!.sections.find(({ id }) => id === section.id)!.items.length }
    : { id: '', name: '', description: '', visible: true, count: 0 })
  error.value = ''
  confirming.value = false
  addOpen.value = false
  dialogOpen.value = true
}
function order() {
  addOpen.value = false
  orderOpen.value = true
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
const save = () => run(async () => {
  const { id, name, description, visible } = form
  const created = await send<{ id?: string }>(id ? `/api/admin/sezioni/${id}` : '/api/admin/sezioni', id ? 'PUT' : 'POST', { name, description, visible })
  if (id) return
  clear()
  await nextTick()
  document.getElementById(created.id!)?.scrollIntoView()
}, form.id ? 'Salvato' : 'Sezione aggiunta')
const remove = () => run(() => send(`/api/admin/sezioni/${form.id}`, 'DELETE'), 'Sezione eliminata')
</script>

<template>
  <div v-if="data" class="page">
    <header>
      <h1>Menu</h1>
      <a href="/menu" target="_blank" class="btn quiet"><PhArrowSquareOut :size="18" aria-hidden="true" />Vedi il menu</a>
    </header>

    <div v-if="!data.sections.length" class="start">
      <p class="big">Che mettiamo nel menu?</p>
      <p>Se hai già il menu in un file o in un messaggio, incollalo: piatti, prezzi e sezioni si dividono da soli. Oppure parti dalla prima sezione.</p>
      <NuxtLink to="/admin/importa" class="btn primary"><PhClipboardText :size="20" aria-hidden="true" />Incolla un menu intero</NuxtLink>
      <button type="button" class="btn" @click="edit()"><PhPlus :size="18" aria-hidden="true" />Crea la prima sezione</button>
    </div>

    <template v-else>
      <p v-if="data.status === 'bozza'" class="notice">Menu in bozza: Google non lo mostra. Quando è pronto, scrivici e lo mettiamo online.</p>
      <div v-if="checks.length" class="chips" role="group" aria-label="Mostra solo">
        <button v-for="{ key, label, count } in checks" :key="key" type="button" class="chip" :aria-pressed="check === key" @click="check = check === key ? null : key">
          {{ label }} <strong>{{ count }}</strong><PhX v-if="check === key" :size="16" weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div class="tools">
        <div class="bar">
          <div class="search">
            <PhMagnifyingGlass :size="20" aria-hidden="true" />
            <input v-model="search" class="input" type="search" enterkeyhint="search" placeholder="Cerca" aria-label="Cerca un piatto">
            <button v-if="search" type="button" class="icon-btn" aria-label="Cancella la ricerca" @click="search = ''"><PhX :size="18" /></button>
          </div>
          <button type="button" class="btn primary" @click="addOpen = true"><PhPlus :size="18" weight="bold" aria-hidden="true" />Aggiungi</button>
        </div>
        <AdminSectionNav v-if="!filtering && sections.length > 1" :key="sections.map(section => section.id).join()" :sections="sections" />
      </div>

      <div v-if="!sections.length" class="none">
        <p>Nessun piatto trovato.</p>
        <button type="button" class="btn" @click="clear">Mostra tutto il menu</button>
      </div>
      <section v-for="section in sections" :id="section.id" :key="section.id" class="card" :aria-label="section.name">
        <div class="head">
          <div class="title">
            <h2>{{ section.name }}</h2>
            <p v-if="!section.visible" class="hint">Nascosta: i clienti non la vedono</p>
          </div>
          <button type="button" class="icon-btn" :aria-label="`Modifica la sezione ${section.name}`" @click="edit(section)"><PhPencilSimple :size="20" /></button>
          <NuxtLink v-if="!filtering" :to="`/admin/piatto/nuovo?sezione=${section.id}`" class="btn" :aria-label="`Aggiungi un piatto in ${section.name}`"><PhPlus :size="16" weight="bold" aria-hidden="true" />Piatto</NuxtLink>
        </div>
        <p v-if="!section.items.length" class="hint empty">Ancora nessun piatto: finché è vuota, i clienti non la vedono.</p>
        <AdminSectionItems :section-id="section.id" :items="section.items" :sortable="!filtering" :touched="touched" />
      </section>
    </template>

    <AdminDialog v-model="addOpen" title="Aggiungi o riordina">
      <div class="choices">
        <NuxtLink to="/admin/piatto/nuovo"><PhForkKnife :size="22" aria-hidden="true" />Nuovo piatto</NuxtLink>
        <button type="button" @click="edit()"><PhRows :size="22" aria-hidden="true" />Nuova sezione</button>
        <NuxtLink to="/admin/importa"><PhClipboardText :size="22" aria-hidden="true" />Incolla un menu intero</NuxtLink>
        <button v-if="data.sections.length > 1" type="button" @click="order"><PhArrowsDownUp :size="22" aria-hidden="true" />Cambia ordine alle sezioni</button>
      </div>
    </AdminDialog>

    <AdminDialog v-model="orderOpen" title="Ordine delle sezioni"><AdminSectionOrder /></AdminDialog>

    <AdminDialog v-model="dialogOpen" :title="confirming ? 'Eliminare la sezione?' : form.id ? 'Modifica sezione' : 'Nuova sezione'" :locked="busy">
      <form v-if="!confirming" class="form" @submit.prevent="save">
        <div class="field">
          <label for="section-name">Nome</label>
          <input id="section-name" v-model="form.name" class="input" maxlength="80" required placeholder="Per esempio Antipasti" autofocus>
        </div>
        <div class="field">
          <label for="section-text">Descrizione (facoltativa)</label>
          <textarea id="section-text" v-model="form.description" class="input" maxlength="300" />
        </div>
        <AdminSwitchField v-model="form.visible" label="Visibile nel menu" />
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="dialog-actions">
          <button v-if="form.id" type="button" class="btn danger" :disabled="busy" @click="confirming = true">Elimina</button>
          <button class="btn primary" :disabled="busy">{{ busy ? 'Salvataggio…' : 'Salva' }}</button>
        </div>
      </form>
      <template v-else>
        <p>“{{ form.name }}”{{ form.count === 1 ? ' e il suo piatto vengono eliminati' : form.count ? ` e i suoi ${form.count} piatti vengono eliminati` : ' viene eliminata' }} per sempre. Per toglierla solo per un po’, spegni “Visibile nel menu”.</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="dialog-actions">
          <button type="button" class="btn" :disabled="busy" @click="confirming = false">Indietro</button>
          <button type="button" class="btn danger" :disabled="busy" @click="remove">Elimina</button>
        </div>
      </template>
    </AdminDialog>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 16px; }
header { display: flex; justify-content: space-between; align-items: center; margin-right: -16px; }
.start { display: grid; justify-items: start; gap: 16px; padding-top: 24px; max-width: 46ch; }
.big { font-family: var(--font-block); font-stretch: 130%; font-size: 2.25rem; line-height: 1; text-transform: uppercase; text-wrap: balance; }
.tools { position: sticky; top: var(--banner, 0px); z-index: 2; display: grid; gap: 4px; min-width: 0; margin-inline: -16px; padding: 8px 16px; background: var(--page); border-bottom: 1px solid var(--line); }
.bar { display: flex; gap: 8px; }
.bar .btn { min-height: 46px; }
.search { position: relative; flex: 1; min-width: 0; }
.search svg:first-child { position: absolute; left: 12px; top: 13px; color: var(--muted); pointer-events: none; }
.search .input { padding-inline: 40px 44px; }
.search .input::-webkit-search-cancel-button { display: none; }
.search .icon-btn { position: absolute; right: 1px; top: 1px; }
.none { display: grid; justify-items: start; gap: 12px; padding: 24px 0; }
section { scroll-margin-top: calc(124px + var(--banner, 0px)); }
.head { display: flex; align-items: center; gap: 4px; padding: 8px 12px 8px 16px; }
.head .btn { padding: 0 12px; }
.title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.empty { padding: 0 16px 16px; }
.choices { display: grid; margin: 0 -20px -20px; }
.choices > * { display: flex; align-items: center; gap: 14px; min-height: 56px; padding: 0 20px; border: 0; border-top: 1px solid var(--line); background: none; font-weight: 600; text-align: left; text-decoration: none; }
.choices > :hover { background: var(--hover); }
.choices > :focus-visible { outline-offset: -2px; }
@media (min-width: 900px) { .tools { margin-inline: 0; padding-inline: 0; } }
</style>
