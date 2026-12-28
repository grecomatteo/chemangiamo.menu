<script setup lang="ts">
const site = useSite()
</script>

<template>
  <LandingPage v-if="site === 'root'" />
  <RestaurantCover v-else />
</template>
