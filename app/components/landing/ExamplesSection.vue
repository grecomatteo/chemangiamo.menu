<script setup lang="ts">
import { examples } from '~/landing/content'

const open = ref(0)
</script>

<template>
  <section id="esempi">
    <div class="head">
      <h2><LandingBlockText :lines="['OGNUNO', 'HA IL SUO']" :height=".17" play /></h2>
      <p>Stesso servizio, quattro locali diversi. I nomi sono inventati, i menu sono quelli che ricevono i clienti veri.</p>
    </div>
    <ul>
      <li v-for="(example, i) in examples" :key="example.slug" :class="{ open: open === i }" :style="{ background: example.background, color: example.color }" @pointerenter="$event.pointerType === 'mouse' && (open = i)">
        <button type="button" :aria-pressed="open === i" @click="open = i">
          <strong>{{ example.name }}</strong><span>{{ example.kind }}</span>
        </button>
        <div class="screens">
          <img :src="`/landing/${example.slug}-cover.webp`" width="560" height="1212" :alt="`Copertina del menu di ${example.name}`" loading="lazy">
          <img :src="`/landing/${example.slug}-menu.webp`" width="560" height="1212" :alt="`Piatti e prezzi di ${example.name}`" loading="lazy">
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
section { padding-top: var(--gap); }
.head { display: grid; gap: 24px; padding: 0 var(--edge) 40px; }
.head p { max-width: 44ch; }
ul { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
li { position: relative; flex: none; width: 84vw; overflow: hidden; scroll-snap-align: center; }
button { position: relative; z-index: 1; display: block; width: 100%; padding: 22px 20px 0; border: 0; background: none; text-align: left; }
button strong { display: block; font-family: var(--font-block); font-size: 2rem; font-stretch: 100%; font-weight: 400; line-height: 1; text-transform: uppercase; }
button span { display: block; margin-top: 8px; font-weight: 600; }
.screens { display: flex; justify-content: center; gap: 12px; height: 320px; margin-top: 24px; }
.screens img { flex: none; width: 37vw; height: auto; align-self: flex-start; border-radius: 9%/4.2%; box-shadow: 0 12px 32px -10px rgb(0 0 0 / .45); }
.screens img + img { margin-top: 32px; }

@media (min-width: 900px) {
  .head { grid-template-columns: 7fr 4fr; gap: 64px; align-items: end; padding-bottom: 56px; }
  ul { overflow: visible; }
  /* Il pannello aperto si allarga come le lettere del marchio. */
  li { flex: 1 1 0; width: 0; min-width: 0; cursor: pointer; transition: flex-grow .7s cubic-bezier(.16, 1, .3, 1); }
  li.open { flex-grow: 2.5; }
  button { padding: 32px 28px 0; }
  button::after { content: ''; position: absolute; inset: 0 0 -900px; }
  button strong { font-size: clamp(1.5rem, 2.2vw, 2.25rem); }
  .screens { justify-content: flex-start; gap: 20px; height: 500px; margin-top: 32px; padding-left: 28px; }
  .screens img { width: clamp(200px, 19vw, 272px); }
  .screens img + img { margin-top: 56px; opacity: 0; transition: opacity .35s; }
  .open .screens img + img { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) { li, .screens img { transition: none !important; } }
</style>
