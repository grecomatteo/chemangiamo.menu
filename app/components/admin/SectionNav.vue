<script setup lang="ts">
/** Salta a una sezione. Con cento piatti l'elenco è lungo una dozzina di schermate. */
const { sections } = defineProps<{ sections: { id: string, name: string }[] }>()
const active = useActiveSection(() => sections.map(section => section.id), 124)
const nav = useTemplateRef('nav')
watch(active, () => {
  const chip = nav.value?.querySelector<HTMLElement>('[aria-current]')
  if (nav.value && chip) nav.value.scrollTo({ left: chip.offsetLeft - 16 })
}, { flush: 'post' })
const jump = (id: string) => document.getElementById(id)?.scrollIntoView()
</script>

<template>
  <nav ref="nav" aria-label="Sezioni del menu">
    <button v-for="section in sections" :key="section.id" type="button" :aria-current="active === section.id || undefined" @click="jump(section.id)">{{ section.name }}</button>
  </nav>
</template>

<style scoped>
nav { position: relative; display: flex; gap: 4px; margin-inline: -16px; padding-inline: 16px; overflow-x: auto; scrollbar-width: none; }
button { flex: none; min-height: 44px; padding: 0 12px; border: 0; border-radius: var(--radius-s); background: none; color: var(--muted); font-size: .9375rem; font-weight: 600; white-space: nowrap; }
button:hover { background: var(--hover); color: var(--ink); }
button[aria-current] { background: var(--brand); color: var(--ink); }
button:focus-visible { outline-offset: -2px; }
</style>
