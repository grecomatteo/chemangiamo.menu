<script setup lang="ts">
import { PhPause, PhPlay } from '@phosphor-icons/vue'
import { clients } from '~/landing/content'

const origin = useRequestURL()
const paused = ref(false)
</script>

<template>
  <section aria-label="I nostri clienti" :class="{ paused }">
    <div class="track">
      <!-- La seconda copia serve solo a far girare la fascia senza stacchi. -->
      <ul v-for="copy in 2" :key="copy" :aria-hidden="copy === 2 || undefined">
        <li v-for="client in clients" :key="client.site">
          <a :href="clientUrl(client.site, origin)" :tabindex="copy === 2 ? -1 : undefined"><LandingClientName :client="client" /></a>
        </li>
      </ul>
    </div>
    <button type="button" :aria-label="paused ? 'Fai ripartire la fascia' : 'Ferma la fascia'" @click="paused = !paused">
      <component :is="paused ? PhPlay : PhPause" :size="18" weight="fill" aria-hidden="true" />
    </button>
  </section>
</template>

<style scoped>
section { position: relative; overflow: hidden; background: var(--ink); color: var(--on-ink); }
.track { display: flex; width: max-content; animation: slide 48s linear infinite; }
ul { display: flex; align-items: center; }
a { display: grid; place-items: center; min-height: 104px; padding: 0 clamp(24px, 3vw, 44px); transition: color .2s; }
button { position: absolute; right: 0; top: 0; display: grid; place-items: center; width: 48px; height: 100%; border: 0; background: var(--ink); }
section:has(a:focus-visible) .track, .paused .track { animation-play-state: paused; }
@media (hover: hover) {
  .track:hover { animation-play-state: paused; }
  a:hover { color: var(--brand); }
}
@keyframes slide { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) {
  .track { width: auto; animation: none; }
  ul { flex-wrap: wrap; justify-content: center; }
  ul[aria-hidden], button { display: none; }
}
</style>
