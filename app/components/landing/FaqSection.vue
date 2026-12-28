<script setup lang="ts">
import { PhPlus } from '@phosphor-icons/vue'
import { faqs } from '~/landing/content'
</script>

<template>
  <section id="domande">
    <h2>Domande frequenti</h2>
    <div>
      <details v-for="faq in faqs" :key="faq.question">
        <summary>{{ faq.question }}<PhPlus :size="22" weight="bold" aria-hidden="true" /></summary>
        <p>{{ faq.answer }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
section { display: grid; gap: 28px; padding: 0 var(--edge) var(--gap); }
details { border-top: 1px solid var(--line); }
details:last-child { border-bottom: 1px solid var(--line); }
summary { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 64px; padding: 16px 0; font-size: 1.1875rem; font-weight: 650; line-height: 1.3; list-style: none; cursor: pointer; }
summary::-webkit-details-marker { display: none; }
summary svg { flex: none; transition: rotate .2s ease-out; }
[open] summary svg { rotate: 45deg; }
details p { max-width: 62ch; padding: 0 40px 22px 0; }
@media (min-width: 900px) { section { grid-template-columns: 4fr 7fr; column-gap: clamp(48px, 7vw, 104px); } h2 { font-size: 2.5rem; } }
</style>
