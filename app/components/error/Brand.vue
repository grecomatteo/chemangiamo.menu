<script setup lang="ts">
import '~/landing/brand.css'

/** Errori fuori dai menu: indirizzo inesistente, menu sospeso, guasto. */
const { status } = defineProps<{ status: number }>()
const site = useSite()
const url = useRequestURL()

const content = computed(() => {
  if (status === 410) return { title: 'Menu in pausa', lines: ['MENU', 'IN PAUSA'], text: 'Al momento questo menu non è attivo. Chiedi al personale del locale.' }
  if (status !== 404) return { title: 'Qualcosa non va', lines: ['CUCINA', 'IN TILT'], text: 'È un problema nostro. Riprova tra qualche istante.', action: 'Riprova', href: url.href }
  if (site.value === 'root') return { title: 'Pagina non trovata', lines: ['TAVOLO', 'SBAGLIATO'], text: 'Questa pagina non esiste. Riparti dall’inizio.', action: 'Vai all’inizio', href: '/' }
  return { title: 'Menu non trovato', lines: ['TAVOLO', 'SBAGLIATO'], text: 'A questo indirizzo non c’è nessun menu. Controlla come è scritto o inquadra di nuovo il QR code.' }
})
useLandingHead(content.value.title, content.value.text)
</script>

<template>
  <main class="landing">
    <img src="/marchio/scritta.svg" alt="Che Mangiamo" width="1090" height="130">
    <div>
      <h1><LandingBlockText :lines="content.lines" :height=".2" play="load" /></h1>
      <p class="lead">{{ content.text }}</p>
      <a v-if="content.action" :href="content.href" class="button">{{ content.action }}</a>
    </div>
  </main>
</template>

<style scoped>
.landing { display: grid; grid-template-rows: auto 1fr; gap: 32px; min-height: 100dvh; padding: 26px var(--edge) max(40px, env(safe-area-inset-bottom)); background: var(--brand); }
img { width: auto; height: clamp(15px, 4.6vw, 24px); }
div { align-self: center; width: 100%; max-width: 860px; }
.lead { max-width: 34ch; margin-top: 28px; }
.button { margin-top: 28px; }
</style>
