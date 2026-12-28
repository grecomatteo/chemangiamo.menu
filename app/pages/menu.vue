<script setup lang="ts">
import { menuData } from '#shared/structuredData'
import { templates } from '~/templates'

const menu = await useMenu()
useThemeHead(menu, 'Menu')
useSearchData(menu.draft ? undefined : origin => menuData(menu, origin))
</script>

<template>
  <component :is="templates[menu.template].Menu" :menu="menu" />
</template>
