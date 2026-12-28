<script setup lang="ts">
const steps = [
  { title: 'Ci mandi il menu', text: 'Piatti, prezzi, allergeni e logo. Le foto possono arrivare dopo.' },
  { title: 'Lo prepariamo noi', text: 'Inseriamo le sezioni e i piatti, poi scegliamo colori e caratteri adatti al locale.' },
  { title: 'Lo controlli', text: 'Lo apri sul telefono e ci dici cosa correggere. Prezzi e allergeni li confermi tu.' },
  { title: 'Metti il QR code sui tavoli', text: 'Ti diamo anche l’accesso per aggiornare il menu da solo.' },
]
</script>

<template>
  <section id="come-si-parte">
    <h2>Come si parte</h2>
    <ol>
      <li v-for="step in steps" :key="step.title">
        <h3>{{ step.title }}</h3>
        <p>{{ step.text }}</p>
      </li>
    </ol>
  </section>
</template>

<style scoped>
section { display: grid; gap: 32px; padding: var(--gap) var(--edge); }
ol { counter-reset: step; }
li { display: grid; grid-template-columns: 56px 1fr; padding: 22px 0; border-top: 1px solid var(--line); counter-increment: step; }
li::before { content: counter(step); grid-row: span 2; font-family: var(--font-heading); font-size: 2.25rem; font-weight: var(--heading-weight); line-height: 1; }
h3 { font-size: clamp(1.375rem, 2.2vw, 1.75rem); }
li p { max-width: 48ch; margin-top: 6px; color: var(--muted); }
@media (min-width: 900px) {
  section { grid-template-columns: 5fr 7fr; column-gap: 48px; }
  h2 { position: sticky; top: 48px; align-self: start; }
  li { grid-template-columns: 88px 1fr; padding: 28px 0; }
  li::before { font-size: 3rem; }
}
</style>
