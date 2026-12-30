<script setup lang="ts">
import '~/landing/brand.css'
import { idealFor, styles } from '~/landing/content'

useLandingHead('Template di menu digitali per ristoranti | Che Mangiamo', 'I template pronti per il menu digitale del tuo ristorante. Prova la demo di ognuno dal telefono, poi lo prepariamo con i tuoi piatti, le tue foto e i tuoi colori.')
useSearchData()
const origin = useRequestURL()
const go = (template: string) => document.getElementById(template)?.scrollIntoView()
</script>

<template>
  <div class="landing">
    <LandingSiteHeader />
    <main>
      <div class="head">
        <h1>
          <span class="sr-only">Scegli lo stile del tuo menu digitale</span>
          <LandingBlockText class="wide" :lines="['SCEGLI LO STILE']" :height=".1" play="load" aria-hidden="true" />
          <LandingBlockText class="narrow" :lines="['SCEGLI', 'LO STILE']" :height=".2" play="load" aria-hidden="true" />
        </h1>
        <p class="lead">Apri le demo e sfogliale. Poi ci mettiamo i tuoi piatti e i tuoi colori.</p>
        <LandingStyleFinder class="finder" @pick="go" />
        <p>I locali delle demo sono inventati.</p>
      </div>
      <section v-for="look in styles" :id="look.template" :key="look.template" :style="{ background: look.background, color: look.color }">
        <div class="text">
          <h2>{{ look.name }}</h2>
          <p class="lead">{{ look.text }}</p>
          <p>{{ look.needs }} <strong>{{ idealFor(look.template) }}</strong></p>
          <a :href="clientUrl(look.site, origin)" class="button">Prova {{ look.name }}</a>
          <p class="note">{{ look.place }} di esempio.</p>
        </div>
        <LandingStylePhones :look="look" />
      </section>
      <div class="own">
        <h2><LandingBlockText :lines="['O SOLO TUO']" :height=".17" play="view" /></h2>
        <div>
          <p class="lead">Con Alla carta lo disegniamo da zero, partendo dal tuo logo e dalle tue foto.</p>
          <NuxtLink to="/#contatto" class="button">Consulenza gratuita</NuxtLink>
        </div>
      </div>
    </main>
    <LandingSiteFooter />
  </div>
</template>

<style scoped>
.head { display: grid; gap: 12px; padding: 12px var(--edge) 48px; background: var(--brand); }
.finder { margin-block: 28px 20px; }
h1 { margin-bottom: 16px; }
.wide { display: none; }
section { display: grid; gap: 40px; padding: 56px var(--edge); }
.text h2 { font-size: clamp(2.5rem, 6vw, 5.5rem); }
.text > * + * { margin-top: 16px; }
.text .button { margin-top: 28px; }
.note { font-size: .9375rem; }
.own { display: grid; gap: 32px; padding: var(--gap) var(--edge); }
.own .button { margin-top: 28px; }
@media (min-width: 700px) { .wide { display: block; } .narrow { display: none; } }
@media (min-width: 900px) {
  section { grid-template-columns: 1fr minmax(0, 560px); align-items: center; column-gap: var(--column-gap); padding-block: 80px; }
  section:nth-of-type(even) { grid-template-columns: minmax(0, 560px) 1fr; }
  section:nth-of-type(even) .text { order: 1; }
  .own { grid-template-columns: 1fr 1fr; align-items: end; column-gap: var(--column-gap); }
}
</style>
