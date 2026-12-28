<script setup lang="ts">
import { clients } from '~/landing/content'
</script>

<template>
  <section id="esempi">
    <div class="head">
      <h2><LandingBlockText :lines="['OGNUNO', 'HA IL SUO']" :height=".17" play="view" /></h2>
      <NuxtLink to="/clienti" class="button">Tutti i clienti</NuxtLink>
    </div>
    <LandingClientPanels :items="clients.slice(0, 4)" menus />
  </section>
</template>

<style scoped>
section { padding-top: var(--gap); }
.head { display: grid; gap: 28px; justify-items: start; padding: 0 var(--edge) 40px; }
h2 { width: 100%; }
@media (min-width: 900px) { .head { grid-template-columns: 7fr 4fr; gap: 64px; align-items: end; padding-bottom: 56px; } .button { justify-self: end; } }
</style>
