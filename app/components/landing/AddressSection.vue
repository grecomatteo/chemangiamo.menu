<script setup lang="ts">
const name = ref('')
const address = computed(() => name.value.normalize('NFD').replace(/[\u0300-\u036F]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pizzeria')
</script>

<template>
  <section>
    <h2>Un indirizzo con il nome del locale</h2>
    <p class="address" aria-live="polite"><strong>{{ address }}</strong><wbr>.chemangiamo.menu</p>
    <div class="row">
      <label>
        Come si chiama il tuo locale?
        <input v-model="name" type="text" maxlength="28" autocomplete="off" placeholder="Pizzeria">
      </label>
      <p>È lo stesso indirizzo del QR code sui tavoli. Puoi metterlo anche su Instagram, su Google e sulla vetrina.</p>
    </div>
  </section>
</template>

<style scoped>
section { padding: var(--gap) var(--edge); background: var(--ink); color: var(--on-ink); }
h2 { max-width: 20ch; font-size: clamp(1.75rem, 3vw, 2.5rem); }
.address { margin-top: 40px; font-family: var(--font-heading); font-size: clamp(2rem, 6.6vw, 5.5rem); font-weight: var(--heading-weight); letter-spacing: var(--heading-tracking); line-height: 1.02; overflow-wrap: anywhere; }
.address strong { font-weight: inherit; color: var(--brand); }
.row { display: grid; gap: 24px; margin-top: 40px; }
label { display: grid; gap: 10px; font-weight: 650; }
input { width: 100%; height: 56px; padding: 0 16px; border: 1px solid #8f837d; border-radius: var(--radius); background: transparent; font-size: 1.125rem; }
input::placeholder { color: #b5aaa4; opacity: 1; }
.row p { max-width: 44ch; color: #d8d0cb; }
@media (min-width: 900px) { .row { grid-template-columns: 5fr 6fr; align-items: end; gap: 64px; } }
</style>
