<script setup lang="ts">
import '~/landing/brand.css'

const place = ref('')
const plan = ref('Non so ancora')
useLandingHead('Che Mangiamo: menu digitali per ristoranti', 'Menu digitali per ristoranti, pizzerie e bar, con i colori del locale. Si aprono dal QR code e i prezzi li cambi tu.')
</script>

<template>
  <div class="landing">
    <LandingSiteHeader />
    <main>
      <LandingHeroSection />
      <LandingClientsBand />
      <LandingExamplesSection />
      <LandingPriceDemo />
      <LandingSignSection v-model="place" />
      <LandingStepsSection />
      <LandingPricesSection @choose="plan = $event" />
      <LandingFaqSection />
      <LandingContactSection v-model:place="place" v-model:plan="plan" />
    </main>
    <LandingSiteFooter />
  </div>
</template>
