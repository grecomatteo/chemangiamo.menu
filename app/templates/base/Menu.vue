<script setup lang="ts">
import { PhArrowLeft } from '@phosphor-icons/vue'
import { ALLERGENS, TAGS } from '#shared/allergens'
import { formatPrice } from '#shared/price'
import type { PublicMenu } from '#shared/types'

const { menu } = defineProps<{ menu: PublicMenu }>()

const nav = useTemplateRef('nav')
const active = useActiveSection(() => menu.sections.map(section => section.id))
watch(active, (id) => {
  const bar = nav.value
  const link = bar?.querySelector<HTMLElement>(`[href="#${CSS.escape(id)}"]`)
  if (bar && link) bar.scrollTo({ left: link.offsetLeft - 24, behavior: 'smooth' })
})
</script>

<template>
  <div class="menu">
    <header>
      <NuxtLink to="/" class="back" aria-label="Torna alla copertina"><PhArrowLeft :size="22" aria-hidden="true" /></NuxtLink>
      <p class="name">{{ menu.restaurant.name }}</p>
    </header>

    <nav ref="nav" aria-label="Sezioni del menu">
      <a v-for="section in menu.sections" :key="section.id" :href="`#${section.id}`" :aria-current="active === section.id || undefined">{{ section.name }}</a>
    </nav>

    <main>
      <p v-if="!menu.sections.length" class="empty">Il menu è in preparazione.</p>
      <section v-for="section in menu.sections" :id="section.id" :key="section.id">
        <h2>{{ section.name }}</h2>
        <p v-if="section.description" class="section-text">{{ section.description }}</p>
        <ul>
          <li v-for="item in section.items" :key="item.id" :class="{ 'sold-out': item.soldOut }">
            <div class="text">
              <div class="line">
                <h3>{{ item.name }}</h3>
                <span v-if="item.prices.length === 1 && !item.prices[0]!.label" class="price">{{ formatPrice(item.prices[0]!.cents) }}</span>
              </div>
              <p v-if="item.soldOut" class="badge">Esaurito</p>
              <p v-if="item.description" class="description">{{ item.description }}</p>
              <dl v-if="item.prices.length > 1 || item.prices[0]?.label" class="prices">
                <div v-for="price in item.prices" :key="price.label"><dt>{{ price.label }}</dt><dd>{{ formatPrice(price.cents) }}</dd></div>
              </dl>
              <p v-if="item.tags.length" class="small">{{ item.tags.map((tag, i) => i ? TAGS[tag].toLowerCase() : TAGS[tag]).join(', ') }}</p>
              <p v-if="item.allergens === null" class="small">Allergeni: chiedi al personale</p>
              <p v-else-if="item.allergens.length" class="small">Allergeni: {{ item.allergens.map(key => ALLERGENS[key].toLowerCase()).join(', ') }}</p>
            </div>
            <MenuPhoto v-if="item.photo" class="thumb" :photo="item.photo" :alt="item.name" sizes="112px" />
          </li>
        </ul>
      </section>
    </main>

    <footer>
      <p v-if="menu.restaurant.coverChargeCents">Coperto {{ formatPrice(menu.restaurant.coverChargeCents) }}</p>
      <p v-if="menu.restaurant.note" class="note">{{ menu.restaurant.note }}</p>
      <p>Per allergie o intolleranze rivolgiti al personale prima di ordinare.</p>
    </footer>
  </div>
</template>

<style scoped>
.menu { --edge: max(20px, calc((100vw - 720px) / 2)); background: var(--bg); color: var(--text); font-family: var(--font-body); min-height: 100dvh; }
header { display: flex; align-items: center; gap: 4px; padding: 8px var(--edge) 0 calc(var(--edge) - 12px); }
.back { display: grid; place-items: center; width: 44px; height: 44px; }
.name { font-family: var(--font-heading); font-weight: 700; font-size: 1.125rem; }
nav { position: sticky; top: 0; z-index: 1; display: flex; gap: 24px; overflow-x: auto; scrollbar-width: none; padding: 0 var(--edge); background: var(--bg); border-bottom: 1px solid var(--line); }
nav a { flex: none; padding: 13px 0 11px; border-bottom: 2px solid transparent; text-decoration: none; color: var(--muted); font-weight: 550; }
nav a[aria-current] { color: var(--text); border-color: var(--accent); }
main { padding: 0 var(--edge); }
section { padding-top: 40px; scroll-margin-top: 48px; }
h2 { font-family: var(--font-heading); font-size: 2rem; font-weight: 700; }
.section-text { margin-top: 6px; color: var(--muted); }
section ul { margin-top: 12px; }
li { display: flex; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--line); }
li:last-child { border-bottom: 0; }
.text { flex: 1; min-width: 0; }
.line { display: flex; justify-content: space-between; gap: 16px; }
h3 { font-size: 1.0625rem; font-weight: 650; line-height: 1.35; overflow-wrap: anywhere; }
.price, dd { font-variant-numeric: tabular-nums; white-space: nowrap; font-weight: 600; color: var(--accent-text); }
.description { margin-top: 4px; color: var(--muted); font-size: .9375rem; }
.prices { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 4px 20px; font-size: .9375rem; }
.prices div { display: flex; gap: 6px; }
.prices dd { margin: 0; }
.small { margin-top: 6px; font-size: .8125rem; color: var(--muted); }
.thumb { flex: none; width: 104px; height: 104px; object-fit: cover; border-radius: 6px; }
.sold-out h3, .sold-out .price, .sold-out .prices { text-decoration: line-through; color: var(--muted); }
.sold-out .thumb { filter: grayscale(1); opacity: .6; }
.badge { margin-top: 4px; font-size: .875rem; font-weight: 650; }
.empty { padding: 64px 0; }
footer { margin-top: 48px; padding: 24px var(--edge) max(32px, env(safe-area-inset-bottom)); border-top: 1px solid var(--line); display: grid; gap: 8px; font-size: .875rem; color: var(--muted); }
.note { white-space: pre-line; }
a:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
@media (prefers-reduced-motion: no-preference) { :global(html:has(.menu)) { scroll-behavior: smooth; } }
</style>
