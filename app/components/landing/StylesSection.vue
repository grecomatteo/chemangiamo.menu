<script setup lang="ts">
import { idealFor, styles, venues } from '~/landing/content'

const origin = useRequestURL()
const indexOf = (template: string) => styles.findIndex(style => style.template === template)
const open = ref(indexOf(venues[0]!.best))
async function go(template: string) {
  open.value = indexOf(template)
  await nextTick()
  document.getElementById(`stile-${template}`)?.parentElement!.scrollIntoView({ block: 'nearest' })
}
async function show(i: number, button: EventTarget | null) {
  open.value = i
  // Sul telefono lo stile di prima si chiude e la pagina si accorcia: si resta su quello scelto.
  await nextTick()
  ;(button as HTMLElement).scrollIntoView({ block: 'nearest', behavior: 'instant' })
}
</script>

<template>
  <section id="template">
    <h2><LandingBlockText :lines="['SCEGLI', 'LO STILE']" :height=".19" play="view" /></h2>
    <LandingStyleFinder class="finder" @suggest="open = indexOf($event)" @pick="go" />
    <ul>
      <li v-for="(look, i) in styles" :key="look.template" :class="{ open: open === i }">
        <h3><button type="button" :aria-expanded="open === i" :aria-controls="`stile-${look.template}`" @click="show(i, $event.currentTarget)">{{ look.name }}</button></h3>
        <div v-show="open === i" :id="`stile-${look.template}`">
          <p class="about">{{ look.text }} {{ look.needs }} <strong>{{ idealFor(look.template) }}</strong></p>
          <a :href="clientUrl(look.site, origin)" class="button">Prova {{ look.name }}</a>
          <p class="note">{{ look.place }} di esempio.</p>
          <LandingStylePhones :look="look" class="phones" />
        </div>
      </li>
    </ul>
    <NuxtLink to="/template" class="button light">Tutti i template</NuxtLink>
  </section>
</template>

<style scoped>
section { padding: var(--gap) var(--edge); background: var(--brand); }
.finder { margin-top: 32px; }
ul { margin: 32px 0; border-bottom: 2px solid var(--ink); }
li { border-top: 2px solid var(--ink); }
h3 button { width: 100%; min-height: 64px; padding: 12px 0; border: 0; background: none; font-family: var(--font-block); font-size: clamp(1.75rem, 3.4vw, 2.75rem); font-stretch: 100%; font-weight: 400; line-height: 1; letter-spacing: 0; text-align: left; text-transform: uppercase; cursor: pointer; }
.open button { font-stretch: 150%; }
.about { max-width: 44ch; margin-bottom: 20px; }
.note { margin-top: 12px; font-size: .9375rem; }
.phones { margin: 28px 0 40px; }
@media (min-width: 900px) {
  /* I telefoni stanno a destra di tutto l'elenco, qualunque stile sia aperto. */
  section { position: relative; min-height: 760px; padding-right: calc(var(--edge) + min(48%, 560px) + var(--column-gap)); }
  .phones { position: absolute; top: 50%; right: var(--edge); width: min(44%, 560px); margin: 0; transform: translateY(-50%); }
  .note { margin-bottom: 28px; }
}
@media (hover: hover) { li:not(.open) button:hover { font-stretch: 125%; } }
@media (prefers-reduced-motion: no-preference) { h3 button { transition: font-stretch .7s var(--ease); } }
</style>
