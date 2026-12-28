<script setup lang="ts">
import { blockHeight } from '~/landing/letters'
import { addressName, signLines } from '~/landing/sign'

const name = defineModel<string>({ required: true })
const DEFAULT = 'Pizzeria da Gino'
const lines = computed(() => {
  const own = signLines(name.value)
  return own.length ? own : signLines(DEFAULT)
})
// Poche righe diventano più alte e un blocco troppo alto si stringe: l'insegna resta piena e non esce dal quadrato.
const height = computed(() => Math.min(0.32, 0.86 / lines.value.length))
const width = computed(() => `${Math.min(100, 10000 / blockHeight(lines.value, height.value))}%`)
const address = computed(() => addressName(name.value) || addressName(DEFAULT))
</script>

<template>
  <section>
    <div class="text">
      <h2>E il tuo locale come si chiama?</h2>
      <input v-model="name" type="text" maxlength="32" autocomplete="off" :placeholder="DEFAULT" aria-label="Nome del tuo locale">
      <p class="address" aria-live="polite"><strong>{{ address }}</strong><wbr>.chemangiamo.menu</p>
      <p>Il tuo menu avrà un indirizzo così. Mettilo anche su Instagram e su Google.</p>
    </div>
    <div class="sign"><LandingBlockText :lines="lines" :height="height" :style="{ width }" /></div>
  </section>
</template>

<style scoped>
section { display: grid; gap: 40px; padding: var(--gap) var(--edge); background: var(--ink); color: var(--on-ink); }
h2 { max-width: 14ch; }
input { width: 100%; height: 60px; margin-top: 28px; padding: 0 18px; border: 2px solid var(--brand); border-radius: var(--radius-m); background: transparent; font-size: 1.25rem; font-weight: 600; }
input::placeholder { color: var(--on-ink-muted); opacity: .85; }
.address { margin-top: 24px; font-size: clamp(1.25rem, 2vw, 1.75rem); font-weight: 350; line-height: 1.25; overflow-wrap: anywhere; }
.address strong { font-weight: 800; color: var(--brand); }
.text p:not(.address) { max-width: 44ch; margin-top: 12px; color: var(--on-ink-muted); }
.sign { display: grid; place-items: center; aspect-ratio: 1; padding: 9%; background: var(--brand); color: var(--ink); }
@media (min-width: 900px) {
  section { grid-template-columns: 1fr 1fr; align-items: center; column-gap: var(--column-gap); }
}
</style>
