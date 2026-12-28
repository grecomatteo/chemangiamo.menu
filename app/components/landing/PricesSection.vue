<script setup lang="ts">
import { plans, samplePrices } from '~/landing/content'

defineEmits<{ choose: [plan: string] }>()
</script>

<template>
  <section id="prezzi">
    <div class="head">
      <h2><LandingBlockText :lines="['IL NOSTRO', 'MENU']" :height=".2" play /></h2>
      <p>Prezzi al mese, per un locale.<template v-if="samplePrices"> Sono cifre di esempio, quelle vere arrivano prima del lancio.</template></p>
    </div>
    <ul>
      <li v-for="plan in plans" :key="plan.name">
        <h3>{{ plan.name }}</h3>
        <p class="amount">{{ plan.price }}<span> € al mese</span></p>
        <p class="text">{{ plan.text }}</p>
        <a href="#contatto" class="button light" :aria-label="`Chiedi ${plan.name}`" @click="$emit('choose', plan.name)">Chiedi questo</a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
section { display: grid; gap: 40px; padding: var(--gap) var(--edge); }
.head p { max-width: 36ch; margin-top: 24px; }
li { display: grid; grid-template-columns: 1fr auto; gap: 8px 20px; align-items: end; padding: 24px 0 28px; border-top: 2px solid var(--ink); }
li:last-child { border-bottom: 2px solid var(--ink); }
h3 { font-family: var(--font-block); font-stretch: 130%; font-size: clamp(1.625rem, 3.6vw, 3rem); font-weight: 400; line-height: 1; text-transform: uppercase; transition: font-stretch .6s cubic-bezier(.16, 1, .3, 1); }
.amount { font-family: var(--font-block); font-stretch: 130%; font-size: clamp(2.25rem, 5vw, 4.25rem); line-height: 1; white-space: nowrap; }
.amount span { font: 600 1rem/1 var(--font-body); }
.text { grid-column: 1 / -1; max-width: 48ch; }
.button { justify-self: start; margin-top: 10px; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) { li:hover h3 { font-stretch: 180%; } }
@media (min-width: 900px) {
  section { grid-template-columns: 4fr 7fr; column-gap: clamp(48px, 7vw, 104px); }
  .head { position: sticky; top: 48px; align-self: start; }
  li { padding: 32px 0 36px; }
  .text { grid-column: 1; }
  .button { justify-self: end; margin: 0; }
}
</style>
