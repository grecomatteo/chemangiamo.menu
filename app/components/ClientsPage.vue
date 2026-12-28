<script setup lang="ts">
import '~/landing/brand.css'
import { clients, sampleClients } from '~/landing/content'

useLandingHead('Esempi di menu digitali per ristoranti | Che Mangiamo', 'Hamburgerie, pizzerie, osterie, gelaterie: scegli un locale e sfoglia il suo menu digitale, come farebbe chi si siede al tavolo.')
useSearchData()
if (sampleClients) useSeoMeta({ robots: 'noindex' })
// Righe da quattro: ogni riga è un gruppo di pannelli.
const rows = computed(() => Array.from({ length: Math.ceil(clients.length / 4) }, (_, i) => clients.slice(i * 4, i * 4 + 4)))
</script>

<template>
  <div class="landing">
    <LandingSiteHeader />
    <main>
      <div class="head">
        <h1>
          <span class="sr-only">Dove mangiamo</span>
          <LandingBlockText class="wide" :lines="['DOVE MANGIAMO']" :height=".1" play="load" aria-hidden="true" />
          <LandingBlockText class="narrow" :lines="['DOVE', 'MANGIAMO']" :height=".22" play="load" aria-hidden="true" />
        </h1>
        <p class="lead">Scegli un locale e apri il suo menu.</p>
        <p v-if="sampleClients">Locali di esempio, con nomi inventati.</p>
      </div>
      <LandingClientPanels v-for="(row, i) in rows" :key="i" :items="row" />
      <div class="join">
        <h2><LandingBlockText :lines="['MANCHI TU']" :height=".2" play="view" /></h2>
        <NuxtLink to="/#contatto" class="button">Consulenza gratuita</NuxtLink>
      </div>
    </main>
    <LandingSiteFooter />
  </div>
</template>

<style scoped>
.head { display: grid; gap: 12px; padding: 12px var(--edge) 48px; background: var(--brand); }
h1 { margin-bottom: 16px; }
.wide { display: none; }
.join { display: grid; gap: 32px; justify-items: start; padding: var(--gap) var(--edge); }
.join h2 { width: 100%; max-width: 760px; }
@media (min-width: 700px) { .wide { display: block; } .narrow { display: none; } }
@media (min-width: 900px) { .join { grid-template-columns: auto auto; align-items: end; justify-content: space-between; } .join h2 { width: 60vw; } }
</style>
