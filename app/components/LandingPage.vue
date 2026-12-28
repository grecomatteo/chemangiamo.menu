<script setup lang="ts">
import { contact } from '~/landing/content'
import '~/landing/brand.css'

const fonts = ['archivo', 'hanken-grotesk']
const hasContact = Boolean(contact.whatsapp || contact.email)
useHead({
  title: 'Che Mangiamo: menu digitali per ristoranti',
  link: fonts.map(font => ({ rel: 'preload', as: 'font', type: 'font/woff2', href: `/fonts/${font}.woff2`, crossorigin: 'anonymous' as const })),
})
// noindex finché mancano logo, contatti e prezzi: vedi docs/piano.md
useSeoMeta({
  description: 'Menu digitale per ristoranti, pizzerie e bar, con i colori del locale. Lo prepariamo noi, poi piatti e prezzi li aggiorni tu.',
  robots: 'noindex',
})
</script>

<template>
  <div class="landing">
    <header>
      <p class="name">Che Mangiamo</p>
      <nav aria-label="Pagina">
        <a href="#esempi">Esempi</a>
        <a href="#come-si-parte" class="wide">Come si parte</a>
        <a href="#prezzi">Prezzi</a>
        <a href="#domande" class="wide">Domande</a>
      </nav>
    </header>
    <main>
      <LandingHeroSection />
      <LandingStylesSection />
      <LandingPriceDemo />
      <LandingAddressSection />
      <LandingStepsSection />
      <LandingOfferSection />
      <LandingFaqSection />
      <section v-if="hasContact" class="close">
        <h2>Mandaci il menu che usi adesso</h2>
        <p>Lo guardiamo insieme e ti diciamo come verrebbe.</p>
        <div class="actions"><LandingContactLinks /></div>
      </section>
    </main>
    <footer>
      <p class="name">Che Mangiamo</p>
      <p>Menu digitali per ristoranti</p>
    </footer>
  </div>
</template>

<style scoped>
header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px var(--edge); background: var(--brand); color: var(--on-brand); }
.name { font-family: var(--font-heading); font-size: 1.375rem; font-weight: var(--heading-weight); letter-spacing: var(--heading-tracking); white-space: nowrap; }
nav { display: flex; gap: clamp(16px, 2.5vw, 32px); }
nav a { padding: 12px 0; font-weight: 650; text-decoration: none; white-space: nowrap; }
nav a:hover { text-decoration: underline; text-underline-offset: 5px; }
.close { display: grid; gap: 20px; padding: var(--gap) var(--edge); background: var(--brand); color: var(--on-brand); }
.close p { font-size: 1.1875rem; font-weight: 500; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; }
footer { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 32px; padding: 32px var(--edge) max(32px, env(safe-area-inset-bottom)); background: var(--ink); color: var(--on-ink); }
@media (max-width: 699px) { .wide { display: none; } }
</style>
