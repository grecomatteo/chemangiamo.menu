<script setup lang="ts">
const styles = [
  { slug: 'panmatto', name: 'Panmatto', kind: 'Hamburgeria', text: 'Verde del logo, foto grandi, piatti in due colonne.', bg: '#1f5b3a', color: '#ffffff' },
  { slug: 'osteria', name: 'Osteria', kind: 'Cucina di stagione', text: 'Fondo scuro, caratteri con le grazie, nessuna foto.', bg: '#e3b34a', color: '#16281f' },
  { slug: 'pizzeria', name: 'Pizzeria', kind: 'Forno a legna', text: 'Bianco e rosso, due prezzi per ogni pizza.', bg: '#c4281c', color: '#ffffff' },
]
</script>

<template>
  <section id="esempi">
    <div class="head">
      <h2>Ogni locale ha il suo</h2>
      <p>Colori, caratteri e disposizione partono dal tuo logo. Questi tre locali sono inventati, i menu sono quelli veri della piattaforma.</p>
    </div>
    <ul tabindex="0" aria-label="Tre esempi di menu">
      <li v-for="style in styles" :key="style.slug" :style="{ background: style.bg, color: style.color }">
        <h3>{{ style.name }}</h3>
        <p>{{ style.text }}</p>
        <div class="screens">
          <img :src="`/landing/${style.slug}-cover.webp`" width="640" height="1385" class="screen" :alt="`Copertina di esempio: ${style.name}, ${style.kind.toLowerCase()}`" loading="lazy">
          <img :src="`/landing/${style.slug}-menu.webp`" width="640" height="1385" class="screen" :alt="`Menu di esempio: ${style.name}`" loading="lazy">
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
section { padding-top: var(--gap); }
.head { display: grid; gap: 20px; padding: 0 var(--edge) 40px; }
.head p { max-width: 46ch; color: var(--muted); }
ul { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
li { flex: none; width: 86vw; padding: 28px 20px 0; overflow: hidden; scroll-snap-align: start; }
h3 { font-size: 1.5rem; }
li p { max-width: 30ch; margin-top: 6px; }
.screens { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; height: 330px; margin-top: 28px; }
.screens img:nth-child(2) { margin-top: 36px; }

@media (min-width: 900px) {
  .head { grid-template-columns: 7fr 5fr; align-items: end; padding-bottom: 56px; }
  ul { overflow: visible; }
  li { flex: 1; width: auto; min-width: 0; padding: 36px clamp(20px, 2.6vw, 44px) 0; }
  li p { min-height: 3em; }
  .screens { gap: 16px; height: clamp(330px, 32vw, 520px); }
}
</style>
