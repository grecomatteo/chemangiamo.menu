<script setup lang="ts">
import { templates } from '~/templates'

const menu = await useMenu()
useThemeHead(menu, 'Menu')
</script>

<template>
  <component :is="templates[menu.template].Menu" :menu="menu" />
</template>
