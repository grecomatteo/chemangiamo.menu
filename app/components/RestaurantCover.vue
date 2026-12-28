<script setup lang="ts">
import { venueData } from '#shared/structuredData'
import { templates } from '~/templates'

const menu = await useMenu()
useThemeHead(menu)
useSearchData(menu.draft ? undefined : origin => venueData(menu, origin))
onNuxtReady(() => templates[menu.template].loadMenu().catch(() => {}))
</script>

<template>
  <component :is="templates[menu.template].Cover" :menu="menu" />
</template>
