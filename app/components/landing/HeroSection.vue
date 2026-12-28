<script setup lang="ts">
const phone = useTemplateRef('phone')
const dishes = useTemplateRef('dishes')
let stop: (() => void) | undefined

// Scorrendo la pagina scorre anche il menu nel telefono.
onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  stop = await onScroll({ trigger: phone.value, start: 0, end: 'bottom top', onUpdate: ({ progress }) => {
    if (dishes.value) dishes.value.style.transform = `translateY(${-progress * 60}%)`
  } })
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div class="hero">
    <h1>
      <span class="sr-only">Il tuo menu, sul loro telefono</span>
      <span class="wide" aria-hidden="true">
        <LandingBlockText class="first" :lines="['IL TUO MENU']" :height=".118" play />
        <LandingBlockText class="rest" :lines="['SUL LORO', 'TELEFONO']" :height=".118 / .735" play />
      </span>
      <LandingBlockText class="narrow" :lines="['IL TUO', 'MENU', 'SUL LORO', 'TELEFONO']" :height=".205" play aria-hidden="true" />
    </h1>
    <div class="intro">
      <p>Menu digitali per ristoranti, pizzerie e bar. Hanno i colori del tuo locale, si aprono dal QR code sul tavolo e i prezzi li cambi tu.</p>
      <div class="actions">
        <a href="#contatto" class="button">Chiedi il tuo menu</a>
        <a href="#esempi" class="button light">Guarda gli esempi</a>
      </div>
    </div>
    <div ref="phone" class="phone" role="img" aria-label="Il menu di Panmatto, un’hamburgeria di esempio, aperto sul telefono">
      <img src="/landing/scorri-testata.webp" width="600" height="218" alt="" fetchpriority="high">
      <div class="view"><img ref="dishes" src="/landing/scorri-piatti.webp" width="600" height="2692" alt=""></div>
    </div>
  </div>
</template>

<style scoped>
.hero { display: grid; overflow: hidden; padding: 12px var(--edge) 0; background: var(--brand); }
.wide { display: none; }
.intro p { max-width: 40ch; margin-top: 24px; font-size: 1.1875rem; font-weight: 500; line-height: 1.4; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.phone { justify-self: center; width: min(78%, 300px); height: 400px; margin-top: 36px; overflow: hidden; border: solid var(--ink); border-width: 8px 8px 0; border-radius: 44px 44px 0 0; background: #fafafa; }
.phone img { width: 100%; height: auto; }
.phone > img { position: relative; z-index: 1; }

@media (min-width: 900px) {
  .hero { grid-template-columns: 73.5% 24%; grid-template-rows: auto auto 1fr; column-gap: 2.5%; min-height: min(820px, calc(100svh - 76px)); }
  .narrow { display: none; }
  h1, .wide { display: contents; }
  .first { grid-column: 1 / -1; }
  .rest { grid-column: 1; margin-top: calc(min(1240px, 100vw - 40px) * .118 * .069); }
  .intro { display: flex; grid-column: 1; align-items: center; justify-content: space-between; gap: 40px; align-self: center; padding: 32px 0; }
  .intro p { margin: 0; font-size: 1.3125rem; }
  .actions { flex: none; flex-direction: column; margin: 0; }
  .phone { grid-column: 2; grid-row: 2 / 4; width: 100%; height: auto; min-height: 480px; max-height: 640px; margin-top: calc(min(1240px, 100vw - 40px) * .118 * .069); contain: size; }
}
</style>
