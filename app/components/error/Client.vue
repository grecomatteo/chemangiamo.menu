<script setup lang="ts">
import type { PublicMenu } from '#shared/types'

/** Pagina inesistente sul sito di un locale: colori e font sono i suoi, e un tocco riporta al menu. */
const { menu } = defineProps<{ menu: PublicMenu }>()
useThemeHead(menu, 'Pagina non trovata')
useSeoMeta({ robots: 'noindex' })
</script>

<template>
  <main>
    <p>{{ menu.restaurant.name }}</p>
    <h1>Questa pagina non c’è</h1>
    <p>L’indirizzo è sbagliato o non esiste più. Il menu invece è qui.</p>
    <a href="/menu">Apri il menu</a>
  </main>
</template>

<style scoped>
main { display: grid; align-content: center; justify-items: start; gap: 12px; min-height: 100dvh; padding: 32px max(24px, calc((100vw - 560px) / 2)); background: var(--bg); color: var(--text); font-family: var(--font-body); }
p { max-width: 36ch; color: var(--muted); }
h1 { font-family: var(--font-heading); font-size: clamp(2.25rem, 10vw, 3.5rem); font-weight: 700; line-height: 1.05; }
a { display: grid; place-items: center; min-height: 56px; margin-top: 16px; padding: 0 32px; border-radius: 12px; background: var(--accent); color: var(--on-accent); font-weight: 600; text-decoration: none; }
a:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }
</style>
