<script setup lang="ts">
import { PhCheck } from '@phosphor-icons/vue'
import { plans, samplePrices } from '~/landing/content'

defineEmits<{ choose: [plan: string] }>()

// Gli elenchi lunghi mostrano le prime voci e un pulsante. Il testo è comunque tutto nella pagina, anche per i motori di ricerca.
const FIRST = 8
const open = ref<string[]>([])
const list = computed(() => plans.map((plan) => {
  const count = plan.groups.reduce((sum, group) => sum + group.items.length, 0)
  const isOpen = open.value.includes(plan.name)
  let shown = 0
  const groups = plan.groups.map((group) => {
    const start = shown
    shown += group.items.length
    return { ...group, items: group.items.map((text, i) => ({ text, hidden: !isOpen && count > FIRST && start + i >= FIRST })) }
  })
  return { ...plan, groups, count, isOpen, long: count > FIRST }
}))
async function toggle(name: string, button: EventTarget | null) {
  open.value = open.value.includes(name) ? open.value.filter(other => other !== name) : [...open.value, name]
  // Chiudendo, la pagina si accorcia: si resta sul pacchetto e non più in basso.
  await nextTick()
  ;(button as HTMLElement).scrollIntoView({ block: 'nearest', behavior: 'instant' })
}
</script>

<template>
  <section id="prezzi">
    <div class="head">
      <h2><LandingBlockText :lines="['IL NOSTRO', 'MENU']" :height=".2" play="view" /></h2>
      <p v-if="samplePrices">Prezzi di esempio.</p>
    </div>
    <ul>
      <li v-for="(plan, p) in list" :key="plan.name" class="plan">
        <h3>{{ plan.name }}</h3>
        <p class="amount">{{ plan.price }}<span> € al mese</span></p>
        <p class="text">{{ plan.text }}</p>
        <div :id="`voci-${p}`" class="included">
          <p v-if="plan.includes" class="includes">{{ plan.includes }}</p>
          <div v-for="(group, i) in plan.groups" v-show="!group.items[0]!.hidden" :key="i" class="group">
            <h4 v-if="group.title">{{ group.title }}</h4>
            <ul>
              <li v-for="item in group.items" v-show="!item.hidden" :key="item.text"><PhCheck :size="18" weight="bold" aria-hidden="true" />{{ item.text }}</li>
            </ul>
          </div>
        </div>
        <button v-if="plan.long" type="button" class="more" :aria-expanded="plan.isOpen" :aria-controls="`voci-${p}`" @click="toggle(plan.name, $event.currentTarget)">
          {{ plan.isOpen ? 'Mostra meno' : `Vedi tutte le ${plan.count} voci` }}<span class="sr-only"> di {{ plan.name }}</span>
        </button>
        <a href="#contatto" class="button light" :aria-label="`Scegli ${plan.name}`" @click="$emit('choose', plan.name)">Scegli</a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
section { display: grid; gap: 40px; padding: var(--gap) var(--edge); }
.head p { max-width: 36ch; margin-top: 24px; }
.plan { display: grid; grid-template-columns: 1fr auto; gap: 8px 20px; align-items: end; padding: 24px 0 28px; border-top: 2px solid var(--ink); }
.plan:last-child { border-bottom: 2px solid var(--ink); }
h3 { font-family: var(--font-block); font-stretch: 130%; font-size: clamp(1.625rem, 3.6vw, 3rem); font-weight: 400; line-height: 1; text-transform: uppercase; transition: font-stretch .6s var(--ease); }
.amount { justify-self: end; font-family: var(--font-block); font-stretch: 130%; font-size: clamp(2.25rem, 5vw, 4.25rem); line-height: 1; white-space: nowrap; }
.amount span { font: 600 1rem/1 var(--font-body); }
.text { grid-column: 1 / -1; max-width: 40ch; }
.button { justify-self: start; margin-top: 12px; }
.included { display: grid; grid-column: 1 / -1; gap: 24px; margin-top: 12px; }
.includes, h4 { font-weight: 800; }
.includes { margin-bottom: -14px; }
h4 { margin-bottom: 10px; }
.group ul { display: grid; gap: 10px 32px; }
.group li { display: grid; grid-template-columns: 18px 1fr; gap: 10px; line-height: 1.35; }
.group svg { margin-top: 3px; }
.more { grid-column: 1 / -1; justify-self: start; margin-top: 8px; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
/* I nomi lunghi devono stare accanto al prezzo anche sui telefoni più piccoli. */
@media (max-width: 374px) { .plan { column-gap: 12px; } h3, .amount { font-stretch: 100%; } }
@media (min-width: 900px) and (hover: hover) and (prefers-reduced-motion: no-preference) { .plan:hover h3 { font-stretch: 180%; } }
@media (min-width: 900px) {
  section { grid-template-columns: 4fr 7fr; column-gap: var(--column-gap); }
  .head { position: sticky; top: 48px; align-self: start; }
  .plan { padding: 32px 0 36px; }
  .text { grid-column: 1; }
  .button { grid-column: 2; grid-row: 2; justify-self: end; margin: 0; }
  .included { grid-row: 3; gap: 28px; margin-top: 20px; }
  .group ul { grid-template-columns: 1fr 1fr; }
}
</style>
