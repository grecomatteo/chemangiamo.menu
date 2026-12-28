<script setup lang="ts">
import { PhClock, PhInstagramLogo, PhMapPin, PhPhone } from '@phosphor-icons/vue'
import type { PublicMenu } from '#shared/types'
import './vetrina.css'

const { menu } = defineProps<{ menu: PublicMenu }>()
const info = computed(() => menu.restaurant)
const mapUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${info.value.name}, ${info.value.address}`)}`)
</script>

<template>
  <main class="vetrina cover">
    <MenuPhoto v-if="info.cover" class="photo" :photo="info.cover" sizes="(min-width: 768px) 54vw, 100vw" eager />
    <div class="content">
      <h1>
        <MenuPhoto v-if="info.logo" class="logo" :photo="info.logo" :alt="info.name" sizes="(min-width: 768px) 340px, 220px" eager />
        <template v-else>{{ info.name }}</template>
      </h1>
      <p v-if="info.tagline" class="tagline">{{ info.tagline }}</p>
      <NuxtLink to="/menu" class="open">Apri il menu</NuxtLink>
      <ul class="info">
        <li v-if="info.address"><PhMapPin :size="18" aria-hidden="true" /><a :href="mapUrl">{{ info.address }}</a></li>
        <li v-if="info.hours"><PhClock :size="18" aria-hidden="true" /><span class="hours">{{ keepHours(info.hours) }}</span></li>
        <li v-if="info.phone"><PhPhone :size="18" aria-hidden="true" /><a :href="`tel:${info.phone.replace(/[^+\d]/g, '')}`">{{ info.phone }}</a></li>
        <li v-if="info.instagram"><PhInstagramLogo :size="18" aria-hidden="true" /><a :href="`https://www.instagram.com/${info.instagram}/`">{{ info.instagram }}</a></li>
      </ul>
    </div>
  </main>
</template>

<style scoped>
.cover { display: flex; flex-direction: column; }
.photo { flex: 1 1 0; width: 100%; min-height: 36dvh; object-fit: cover; border-radius: 0 0 28px 28px; }
.content { display: flex; flex-direction: column; align-items: center; padding: 28px 24px max(24px, env(safe-area-inset-bottom)); text-align: center; }
.cover:not(:has(.photo)) .content { flex: 1; justify-content: center; }
h1 { max-width: 100%; font-family: var(--font-heading); font-size: clamp(2.25rem, 11vw, 3rem); font-weight: 800; line-height: 1.05; letter-spacing: -1px; overflow-wrap: break-word; }
.logo { width: auto; height: auto; max-width: min(220px, 60vw); max-height: 110px; }
.tagline { max-width: 32ch; margin-top: 14px; font-size: 1rem; color: var(--muted); text-wrap: balance; }
.open { display: grid; place-items: center; width: 100%; max-width: 340px; min-height: 56px; margin-top: 22px; border-radius: 28px; background: var(--accent); color: var(--on-accent); font-size: 1.0625rem; font-weight: 600; text-decoration: none; transition: transform .15s ease-out; }
.open:active { transform: scale(.98); }
.info { display: grid; margin-top: 14px; text-align: left; }
.info li { display: flex; gap: 8px; align-items: flex-start; }
.info svg { flex: none; margin-top: 9px; color: var(--muted); }
.info a, .hours { padding: 8px 0; line-height: 20px; }
.info a { text-decoration-color: var(--line); text-underline-offset: 3px; }
.hours { white-space: pre-line; }

@media (min-width: 768px) {
  .cover { flex-direction: row-reverse; }
  .photo { flex: 1.15; min-width: 0; height: 100dvh; position: sticky; top: 0; border-radius: 28px 0 0 28px; }
  .content { flex: 1; min-width: 0; align-items: flex-start; justify-content: center; padding: 48px clamp(40px, 7vw, 120px); text-align: left; }
  h1 { font-size: clamp(3rem, 5vw, 4.5rem); }
  .logo { max-width: 340px; max-height: 180px; }
  .tagline { font-size: 1.1875rem; }
  .open { width: auto; padding: 0 48px; margin-top: 28px; }
  .info { margin-top: 24px; }
}
</style>
