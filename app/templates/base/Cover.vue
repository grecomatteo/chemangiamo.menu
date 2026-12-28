<script setup lang="ts">
import { PhArrowRight, PhClock, PhInstagramLogo, PhMapPin, PhPhone } from '@phosphor-icons/vue'
import type { PublicMenu } from '#shared/types'

const { menu } = defineProps<{ menu: PublicMenu }>()
const info = computed(() => menu.restaurant)
</script>

<template>
  <main class="cover">
    <MenuPhoto v-if="info.cover" class="photo" :photo="info.cover" sizes="(min-width: 900px) 60vw, 100vw" eager />
    <div class="content">
      <h1>
        <MenuPhoto v-if="info.logo" class="logo" :photo="info.logo" :alt="info.name" sizes="200px" eager />
        <template v-else>{{ info.name }}</template>
      </h1>
      <p v-if="info.tagline" class="tagline">{{ info.tagline }}</p>
      <NuxtLink to="/menu" class="open">Apri il menu <PhArrowRight :size="20" weight="bold" aria-hidden="true" /></NuxtLink>
      <ul class="info">
        <li v-if="info.address">
          <PhMapPin :size="20" aria-hidden="true" />
          <a :href="`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${info.name}, ${info.address}`)}`">{{ info.address }}</a>
        </li>
        <li v-if="info.hours"><PhClock :size="20" aria-hidden="true" /><span class="hours">{{ keepHours(info.hours) }}</span></li>
        <li v-if="info.phone"><PhPhone :size="20" aria-hidden="true" /><a :href="`tel:${info.phone.replace(/[^+\d]/g, '')}`">{{ info.phone }}</a></li>
        <li v-if="info.instagram"><PhInstagramLogo :size="20" aria-hidden="true" /><a :href="`https://www.instagram.com/${info.instagram}/`">{{ info.instagram }}</a></li>
      </ul>
    </div>
  </main>
</template>

<style scoped>
.cover { min-height: 100dvh; display: grid; grid-template-rows: minmax(0, 1fr) auto; background: var(--bg); color: var(--text); font-family: var(--font-body); }
.photo { width: 100%; height: 100%; min-height: 38dvh; object-fit: cover; }
.content { grid-row: 2; padding: 32px 24px max(32px, env(safe-area-inset-bottom)); }
h1 { font-family: var(--font-heading); font-size: clamp(2.75rem, 13vw, 5.5rem); font-weight: 700; line-height: .95; overflow-wrap: break-word; }
.logo { width: auto; height: auto; max-width: 200px; max-height: 120px; }
.tagline { margin-top: 12px; font-size: 1.125rem; max-width: 34ch; }
.open { display: flex; align-items: center; justify-content: space-between; min-height: 56px; margin-top: 28px; padding: 0 20px; background: var(--accent); color: var(--on-accent); font-weight: 650; font-size: 1.0625rem; text-decoration: none; border-radius: 6px; }
.open:active { transform: scale(.985); }
.open:focus-visible, .info a:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }
.info { margin-top: 24px; display: grid; gap: 4px; font-size: .9375rem; }
.info li { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
.info svg { flex: none; margin-top: 1px; }
.hours { white-space: pre-line; }
.info a { margin: -8px 0; padding: 8px 0; text-underline-offset: 3px; text-decoration-color: var(--line); }

@media (min-width: 900px) {
  .cover { grid-template-rows: none; grid-template-columns: 3fr 2fr; }
  .cover:not(:has(.photo)) { grid-template-columns: min(100%, 640px); justify-content: center; }
  .photo { height: 100dvh; }
  .content { grid-row: auto; align-self: center; padding: 48px; max-width: 640px; }
  .open { max-width: 400px; }
  h1 { font-size: clamp(3rem, 5.5vw, 5.5rem); }
}
</style>
