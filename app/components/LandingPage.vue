<script setup lang="ts">
import '~/landing/brand.css'
import { siteData } from '~/landing/siteData'

const place = ref('')
const plan = ref('Non so ancora')
useLandingHead('Menu digitale per ristoranti con QR code | Che Mangiamo', 'Il menu digitale del tuo ristorante, con le tue foto e i tuoi colori. Si apre dal QR code senza app e i prezzi li cambi dal telefono. Consulenza gratuita.')
useSearchData(siteData)
</script>

<template>
  <div class="landing">
    <LandingSiteHeader />
    <main>
      <LandingHeroSection />
      <LandingClientsBand />
      <LandingExamplesSection />
      <LandingPriceDemo />
      <LandingStylesSection />
      <LandingSignSection v-model="place" />
      <LandingStepsSection />
      <LandingPricesSection @choose="plan = $event" />
      <LandingFaqSection />
      <LandingContactSection v-model:place="place" v-model:plan="plan" />
    </main>
    <LandingSiteFooter />
  </div>
</template>
