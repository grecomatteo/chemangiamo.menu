<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import { contrast } from '#shared/theme'
import type { PublicMenu } from '#shared/types'

/** La nostra firma in fondo ai menu, con il link alla landing. Quale mostrare lo decide il pacchetto (shared/plans.ts). */
const { menu } = defineProps<{ menu: PublicMenu }>()
const landing = landingUrl(useRequestURL())
const logo = computed(() => {
  const { background } = menu.theme.colors
  const dark = menu.signature === 'firma' && contrast(background, '#ffffff') > contrast(background, '#15120e')
  return `/marchio/scritta${dark ? '-bianco' : ''}.svg`
})
</script>

<template>
  <!-- In una scheda nuova: chi è al tavolo non perde il menu. -->
  <a :href="landing" target="_blank" rel="noopener" class="signature" :class="menu.signature">
    <template v-if="menu.signature === 'fascia'">
      <img :src="logo" alt="Che Mangiamo" width="1090" height="130">
      <span>Il menu per il tuo locale <PhArrowRight :size="16" weight="bold" aria-hidden="true" /></span>
    </template>
    <template v-else>
      <span>Menu realizzato da</span>
      <img :src="logo" alt="Che Mangiamo" width="1090" height="130">
    </template>
  </a>
</template>

<style scoped>
/* Con pochi piatti resta comunque in fondo allo schermo. */
.signature { position: sticky; top: 100dvh; display: flex; align-items: center; font-size: .8125rem; line-height: 1.3; text-decoration: none; }
img { flex: none; width: auto; height: 13px; }
.firma { justify-content: center; gap: 9px; width: max-content; min-height: 60px; margin: 0 auto; padding: 0 12px max(16px, env(safe-area-inset-bottom)); color: var(--muted); }
/* Giallo e nero del marchio, uguali in ogni menu: docs/marchio.md. */
.fascia { justify-content: space-between; gap: 12px; padding: 16px var(--edge, 20px) max(16px, env(safe-area-inset-bottom)); background: #ffcd12; color: #15120e; font-weight: 650; }
.fascia span { display: inline-flex; align-items: center; gap: 6px; }
@media (max-width: 359px) { .fascia svg { display: none; } }
.fascia:focus-visible { outline-color: #15120e; outline-offset: -4px; }
</style>
