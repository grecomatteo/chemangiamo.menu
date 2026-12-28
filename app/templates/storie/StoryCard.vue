<script setup lang="ts">
import type { MenuSection } from '#shared/types'
import { isStory, storyPhotos } from './feed'
import LivePhoto from './LivePhoto.vue'

const { section, playing } = defineProps<{ section: MenuSection, playing: boolean, eager?: boolean }>()

const photos = computed(() => storyPhotos(section))
const shown = ref(0)
watch(() => playing, () => { shown.value = 0 })
// La barra in alto fa da orologio: quando finisce di riempirsi si passa alla foto dopo.
const next = () => { shown.value = (shown.value + 1) % photos.value.length }
</script>

<template>
  <NuxtLink :to="`/menu#${section.id}`" class="card" :class="{ playing, plain: !photos.length, over: photos[shown] && isStory(photos[shown]!) }">
    <template v-if="photos.length">
      <template v-for="(photo, index) in photos" :key="photo.id">
        <LivePhoto
          v-if="index === 0 || playing" class="photo" :class="{ on: index === shown, story: isStory(photo) }"
          :photo="photo" sizes="(min-width: 900px) 300px, 74vw" :eager="eager && index === 0"
        />
      </template>
      <span v-if="photos.length > 1" class="bars" aria-hidden="true">
        <span v-for="(photo, index) in photos" :key="photo.id" :class="{ done: index < shown, now: index === shown }"><i @animationend="next" /></span>
      </span>
    </template>
    <span v-else class="names" aria-hidden="true">
      <span v-for="item in section.items.slice(0, 5)" :key="item.id">{{ item.name }}</span>
    </span>
    <span class="label">
      <span class="name">{{ section.name }}</span>
      <span class="count">{{ section.items.length }} {{ section.items.length === 1 ? 'prodotto' : 'prodotti' }}</span>
    </span>
  </NuxtLink>
</template>

<style scoped>
.card { position: relative; display: flex; flex-direction: column; justify-content: flex-end; height: 100%; overflow: hidden; border-radius: 28px; background: var(--surface); text-decoration: none; transform: scale(.94); transition: transform .35s cubic-bezier(.2, .8, .2, 1); }
.card.playing { transform: none; }
.card:active { transform: scale(.97); }
.photo { bottom: 25%; opacity: 0; transition: opacity .5s; }
.photo.story { bottom: 0; }
.photo.on { opacity: 1; }
.bars { position: absolute; inset: 0 0 auto; display: flex; gap: 5px; padding: 14px 20px 44px; background: linear-gradient(rgb(0 0 0 / .45), transparent); }
.bars > span { flex: 1; height: 3px; overflow: hidden; border-radius: 3px; background: rgb(255 255 255 / .45); }
.bars i { display: block; height: 100%; background: #fff; transform: scaleX(0); transform-origin: left; }
.bars .done i { transform: none; }
.label { position: relative; display: flex; flex-direction: column; justify-content: center; min-height: 25%; padding: 14px 20px; background: var(--surface); }
.over .label { padding: 96px 20px 24px; background: linear-gradient(transparent, color-mix(in srgb, var(--surface) 78%, transparent) 52%, var(--surface)); }
.name { display: block; font-family: var(--font-heading); font-size: 1.75rem; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; overflow-wrap: break-word; text-wrap: balance; }
.count { display: block; margin-top: 6px; font-size: .9375rem; color: var(--muted); }
.plain { justify-content: space-between; background: var(--accent); color: var(--on-accent); }
.plain .label { background: none; }
.plain .count { color: inherit; }
.names { display: grid; gap: 10px; padding: 24px 20px 0; font-size: 1.0625rem; font-weight: 600; line-height: 1.25; }
.names span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

@media (min-width: 900px) {
  .card { transform: none; }
  .card:active { transform: scale(.98); }
}
@media (prefers-reduced-motion: no-preference) {
  .playing .now i { animation: fill 3.4s linear forwards; }
}
@media (prefers-reduced-motion: reduce) {
  .bars { display: none; }
  .card { transition: none; }
}
@keyframes fill { to { transform: none; } }
</style>
