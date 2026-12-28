<script setup lang="ts">
import type { NuxtError } from '#app'
import type { PublicMenu } from '#shared/types'

const { error } = defineProps<{ error: NuxtError }>()

// Un indirizzo sbagliato dentro il sito di un locale resta nello stile del locale. Tutto il resto è di Che Mangiamo.
const inside = useSite().value === 'restaurant' && error.statusCode === 404
const { data: menu } = await useAsyncData('error-menu', async () => inside ? await useRequestFetch()<PublicMenu>('/api/menu').catch(() => null) : null)
</script>

<template>
  <LazyErrorClient v-if="menu" :menu="menu" />
  <LazyErrorBrand v-else :status="error.statusCode ?? 500" />
</template>
