<script setup lang="ts">
import { contact } from '~/landing/content'

const hasContact = Boolean(contact.whatsapp || contact.email)
</script>

<template>
  <div class="hero">
    <h1>Il menu del tuo locale, sul telefono di chi è a tavola.</h1>
    <div class="intro">
      <p>Un menu digitale con i tuoi colori e le tue foto. Lo prepariamo noi, poi piatti e prezzi li aggiorni tu quando vuoi.</p>
      <div class="actions">
        <LandingContactLinks main-only />
        <a href="#prova" class="button" :class="{ light: hasContact }">Prova a cambiare un prezzo</a>
      </div>
    </div>
    <div class="phones">
      <img src="/landing/panmatto-cover.webp" width="640" height="1385" class="screen" alt="Copertina del menu di Panmatto: foto di un hamburger, logo e pulsante Apri il menu" fetchpriority="high">
      <img src="/landing/panmatto-menu.webp" width="640" height="1385" class="screen" alt="Il menu di Panmatto, con le sezioni in alto e i piatti con foto e prezzo">
      <img src="/landing/panmatto-piatto.webp" width="640" height="1385" class="screen" alt="La scheda di un piatto, con foto, prezzo e allergeni">
    </div>
  </div>
</template>

<style scoped>
.hero { display: grid; overflow: hidden; padding: 24px var(--edge) 0; background: var(--brand); color: var(--on-brand); }
h1 { max-width: 17ch; font-size: clamp(2.625rem, 7.1vw, 6rem); }
.intro { margin-top: 24px; }
.intro p { max-width: 38ch; font-size: clamp(1.125rem, 1.5vw, 1.3125rem); font-weight: 500; line-height: 1.4; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
/* Le schermate escono dal fondo: si vede la parte alta, quella che conta. */
.phones { display: flex; gap: 14px; height: 400px; margin-top: 40px; }
.phones img { flex: none; align-self: flex-start; width: min(62vw, 270px); }

@media (min-width: 900px) {
  .hero { grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); column-gap: 48px; padding-top: 40px; }
  h1 { grid-column: 1 / -1; }
  .intro { margin-top: 48px; }
  .phones { height: clamp(400px, 38vw, 560px); gap: 20px; margin-top: 48px; }
  .phones img { flex: 1; width: 0; }
  .phones img:nth-child(2) { margin-top: 44px; }
  .phones img:nth-child(3) { margin-top: 88px; }
}
@media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
  .phones img { animation: rise .8s cubic-bezier(.16, 1, .3, 1) backwards; }
  .phones img:nth-child(2) { animation-delay: .08s; }
  .phones img:nth-child(3) { animation-delay: .16s; }
}
@keyframes rise { from { transform: translateY(120px); } }
</style>
