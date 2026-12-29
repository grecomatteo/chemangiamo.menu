<script setup lang="ts">
import type { MenuSection } from '#shared/types'
import { storyPhotos } from './feed'
import LivePhoto from './LivePhoto.vue'

const { section, playing } = defineProps<{ section: MenuSection, playing: boolean, eager?: boolean }>()

const photos = computed(() => storyPhotos(section))
const shown = ref(0)
watch(() => playing, () => { shown.value = 0 })
// La barra in alto fa da orologio: quando finisce di riempirsi si passa alla foto dopo. All'ultima ci si ferma.
const next = () => { if (shown.value < photos.value.length - 1) shown.value++ }
</script>

<template>
  <NuxtLink :to="`/menu#${section.id}`" class="story" :class="{ playing, plain: !photos.length }">
    <template v-if="photos.length">
      <template v-for="(photo, index) in photos" :key="photo.id">
        <LivePhoto
          v-if="index === 0 || playing" class="photo" :class="{ on: index === shown }"
          extend :photo="photo" sizes="(min-width: 600px) 300px, 76vw" :eager="eager && index === 0"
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
    </span>
  </NuxtLink>
</template>

<style scoped>
.story { position: relative; display: flex; flex-direction: column; justify-content: flex-end; height: 100%; overflow: hidden; border-radius: 28px; background: var(--surface); text-decoration: none; transform: scale(.94); transition: transform .35s cubic-bezier(.2, .8, .2, 1); }
.story.playing { transform: none; }
.story:active { transform: scale(.97); }
.photo { --room: 76px; --fill: 180cqw; --align: 0; --fade-in: 0%; opacity: 0; transition: opacity .5s; }
.photo.on { opacity: 1; }
.bars { position: absolute; inset: 0 0 auto; display: flex; gap: 5px; padding: 14px 20px 44px; background: linear-gradient(rgb(0 0 0 / .45), transparent); }
.bars > span { flex: 1; height: 3px; overflow: hidden; border-radius: 3px; background: rgb(255 255 255 / .45); }
.bars i { display: block; height: 100%; background: #fff; transform: scaleX(0); transform-origin: left; }
.bars .done i { transform: none; }
.label { position: relative; padding: 64px 20px 24px; background: linear-gradient(transparent, rgb(0 0 0 / .5)); color: #fff; text-shadow: 0 1px 14px rgb(0 0 0 / .5); }
.name { display: block; font-family: var(--font-heading); font-size: 1.75rem; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; overflow-wrap: break-word; text-wrap: balance; }
.plain { justify-content: space-between; }
.plain .label { padding-top: 0; background: none; color: var(--text); text-shadow: none; }
.names { padding: 10px 20px 0; font-size: 1.0625rem; font-weight: 600; line-height: 1.3; }
.names span { display: -webkit-box; overflow: hidden; padding: 14px 0; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.names span + span { border-top: 1px solid var(--line); }

@media (min-width: 600px) {
  .story { transform: none; }
  .story:active { transform: scale(.98); }
}
@media (prefers-reduced-motion: no-preference) {
  .playing .now i { animation: fill 3.4s linear forwards; }
}
@media (prefers-reduced-motion: reduce) {
  .bars { display: none; }
  .story { transition: none; }
}
@keyframes fill { to { transform: none; } }
</style>
