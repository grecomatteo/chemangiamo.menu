<script setup lang="ts">
import '~/landing/brand.css'

const fonts = ['che-mangiamo', 'hanken-grotesk']
const place = ref('')
const plan = ref('Non so ancora')

useHead({
  title: 'Che Mangiamo: menu digitali per ristoranti',
  link: [
    ...fonts.map(font => ({ rel: 'preload' as const, as: 'font' as const, type: 'font/woff2', href: `/fonts/${font}.woff2`, crossorigin: 'anonymous' as const })),
    { rel: 'icon', type: 'image/svg+xml', href: '/marchio/icona-piccola.svg' },
  ],
  meta: [{ name: 'theme-color', content: '#ffcd12' }],
})
// noindex finché i prezzi sono di esempio e il modulo non spedisce: vedi docs/piano.md
useSeoMeta({
  description: 'Menu digitali per ristoranti, pizzerie e bar, con i colori del locale. Si aprono dal QR code e i prezzi li cambi tu.',
  robots: 'noindex',
})
</script>

<template>
  <div class="landing">
    <header>
      <a href="#" class="logo"><img src="/marchio/scritta.svg" alt="Che Mangiamo" width="1090" height="130"></a>
      <nav aria-label="Pagina">
        <a href="#esempi" class="wide">Esempi</a>
        <a href="#come-si-parte" class="wide">Come si parte</a>
        <a href="#prezzi">Prezzi</a>
        <a href="#contatto">Contatto</a>
      </nav>
    </header>
    <main>
      <LandingHeroSection />
      <LandingExamplesSection />
      <LandingPriceDemo />
      <LandingSignSection v-model="place" />
      <LandingStepsSection />
      <LandingPricesSection @choose="plan = $event" />
      <LandingFaqSection />
      <LandingContactSection v-model:place="place" v-model:plan="plan" />
    </main>
    <footer>
      <LandingBlockText :lines="['CHEMANGIAMO']" :height=".119" />
      <p>Menu digitali per ristoranti</p>
    </footer>
  </div>
</template>

<style scoped>
header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px var(--edge); background: var(--brand); }
.logo { display: block; flex: none; padding: 12px 0; }
.logo img { width: auto; height: clamp(15px, 4.6vw, 24px); }
nav { display: flex; gap: clamp(16px, 2.5vw, 32px); }
nav a { padding: 12px 0; font-weight: 650; text-decoration: none; white-space: nowrap; }
nav a:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
footer { display: grid; gap: 24px; padding: 56px var(--edge) max(32px, env(safe-area-inset-bottom)); background: var(--ink); color: var(--brand); }
footer p { color: var(--on-ink); }
@media (max-width: 699px) { .wide { display: none; } }
</style>
