<script setup lang="ts">
import { steps } from '~/landing/content'
</script>

<template>
  <section id="come-si-parte">
    <h2><LandingBlockText :lines="['SI PARTE COSÌ']" :height=".105" scroll /></h2>
    <ol>
      <li v-for="step in steps" :key="step.title">
        <h3>{{ step.title }}</h3>
        <p>{{ step.text }}</p>
      </li>
    </ol>
  </section>
</template>

<style scoped>
section { padding: var(--gap) var(--edge); background: var(--brand); }
ol { display: grid; gap: 32px 28px; margin-top: 40px; counter-reset: step; }
li { display: grid; grid-template-columns: 64px 1fr; counter-increment: step; }
li::before { content: counter(step); grid-row: span 2; font-family: var(--font-block); font-size: 3.5rem; line-height: 1; }
h3 { font-size: 1.375rem; }
li p { max-width: 34ch; margin-top: 6px; }
@media (min-width: 700px) { ol { grid-template-columns: 1fr 1fr; } }
@media (min-width: 1100px) {
  ol { grid-template-columns: repeat(4, 1fr); margin-top: 64px; }
  li { display: block; }
  li::before { display: block; margin-bottom: 20px; font-size: 6rem; }
}
</style>
