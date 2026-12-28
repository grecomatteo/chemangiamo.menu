<script setup lang="ts">
import { addressName, signLines } from '~/landing/sign'

const name = defineModel<string>({ required: true })
const DEFAULT = 'Pizzeria da Gino'
const lines = computed(() => {
  const own = signLines(name.value)
  return own.length ? own : signLines(DEFAULT)
})
// Poche righe diventano più alte, così l'insegna resta piena.
const height = computed(() => Math.min(0.32, 0.86 / lines.value.length))
const address = computed(() => addressName(name.value) || addressName(DEFAULT))
</script>

<template>
  <section>
    <div class="text">
      <h2>Scrivi il nome del tuo locale</h2>
      <input v-model="name" type="text" maxlength="24" autocomplete="off" :placeholder="DEFAULT" aria-label="Nome del tuo locale">
      <p class="address" aria-live="polite"><strong>{{ address }}</strong><wbr>.chemangiamo.menu</p>
      <p>Sarà un indirizzo così, lo stesso del QR code. Puoi metterlo anche su Instagram e su Google.</p>
      <p>Qui il nome usa le nostre lettere. Nel tuo menu ci saranno il tuo logo e i tuoi caratteri.</p>
    </div>
    <div class="sign"><LandingBlockText :lines="lines" :height="height" /></div>
  </section>
</template>

<style scoped>
section { display: grid; gap: 40px; padding: var(--gap) var(--edge); background: var(--ink); color: var(--on-ink); }
h2 { max-width: 12ch; }
input { width: 100%; height: 60px; margin-top: 28px; padding: 0 18px; border: 2px solid var(--brand); border-radius: var(--radius); background: transparent; font-size: 1.25rem; font-weight: 600; }
input::placeholder { color: #b8b2a6; opacity: 1; }
.address { margin-top: 24px; font-size: 1.25rem; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
.address strong { font-weight: inherit; color: var(--brand); }
.text p:not(.address) { max-width: 44ch; margin-top: 12px; color: #d9d4ca; }
.sign { display: grid; align-items: center; min-height: min(100%, 90vw); padding: 9%; background: var(--brand); color: var(--ink); }
@media (min-width: 900px) {
  section { grid-template-columns: 1fr 1fr; align-items: center; column-gap: clamp(48px, 7vw, 104px); }
  .sign { aspect-ratio: 1; min-height: 0; }
}
</style>
