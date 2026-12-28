<script setup lang="ts">
import { templates } from '~/templates'

const menu = await useMenu()
useThemeHead(menu)
onNuxtReady(() => templates[menu.template].loadMenu().catch(() => {}))
</script>

<template>
  <component :is="templates[menu.template].Cover" :menu="menu" />
</template>
