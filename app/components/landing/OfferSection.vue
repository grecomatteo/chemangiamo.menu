<script setup lang="ts">
import { included, plans } from '~/landing/content'
</script>

<template>
  <section id="prezzi">
    <h2>Cosa comprende</h2>
    <dl>
      <div v-for="item in included" :key="item.title">
        <dt>{{ item.title }}</dt>
        <dd>{{ item.text }}</dd>
      </div>
    </dl>
    <div class="prices">
      <h3>Prezzi</h3>
      <ul v-if="plans.length">
        <li v-for="plan in plans" :key="plan.name">
          <h4>{{ plan.name }}</h4>
          <p class="amount">{{ plan.price }} <small v-if="plan.period">{{ plan.period }}</small></p>
          <ul>
            <li v-for="feature in plan.features" :key="feature">{{ feature }}</li>
          </ul>
        </li>
      </ul>
      <p v-else>Stiamo definendo i pacchetti. Li trovi qui appena sono pronti.</p>
    </div>
  </section>
</template>

<style scoped>
section { padding: var(--gap) var(--edge); background: var(--tint); }
dl { display: grid; gap: 28px; margin-top: 40px; }
dt { font-size: 1.25rem; font-weight: 700; }
dd { max-width: 38ch; margin: 4px 0 0; color: var(--muted); }
.prices { margin-top: 48px; padding-top: 28px; border-top: 2px solid var(--ink); }
.prices h3 { font-size: 1.5rem; }
.prices > p { margin-top: 6px; }
.prices > ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 16px; margin-top: 20px; }
.prices > ul > li { padding: 24px; border-radius: var(--radius); background: var(--paper); }
h4 { font-size: 1.125rem; font-weight: 700; }
.amount { margin: 8px 0 16px; font-family: var(--font-heading); font-size: 2.5rem; font-weight: var(--heading-weight); line-height: 1.1; }
.amount small { font: 500 1rem var(--font-body); }
@media (min-width: 640px) { dl { grid-template-columns: 1fr 1fr; column-gap: 40px; } }
@media (min-width: 1000px) { dl { grid-template-columns: repeat(3, 1fr); row-gap: 44px; margin-top: 56px; } }
</style>
