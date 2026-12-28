<script setup lang="ts">
import { formatPrice, parsePrice } from '#shared/price'

const dishes = reactive([
  { slug: 'patatine-ricche', name: 'Patatine ricche', text: 'Cheddar fuso e macinato speziato.', input: '6,50', cents: 650, soldOut: false },
  { slug: 'anelli', name: 'Anelli di cipolla', text: 'Pastella croccante, salsa allo yogurt.', input: '4,50', cents: 450, soldOut: false },
  { slug: 'alette', name: 'Alette piccanti', text: 'Otto alette glassate.', input: '7,00', cents: 700, soldOut: true },
])
type Dish = (typeof dishes)[number]

const isValid = (dish: Dish) => parsePrice(dish.input) !== null
function update(dish: Dish) {
  dish.cents = parsePrice(dish.input) ?? dish.cents
}
</script>

<template>
  <section id="prova">
    <div>
      <h2><LandingBlockText :lines="['IL PREZZO', 'LO CAMBI', 'TU']" :height=".19" play="view" /></h2>
      <p class="lead">Finite le alette? Segnale qui. È aumentato l’olio? Ritocca le patatine.</p>
      <ul class="fields">
        <li v-for="dish in dishes" :key="dish.slug">
          <label class="price">
            <span>{{ dish.name }}</span>
            <span class="box"><input v-model="dish.input" inputmode="decimal" autocomplete="off" maxlength="7" :aria-invalid="!isValid(dish)" :aria-describedby="isValid(dish) ? undefined : `errore-${dish.slug}`" @input="update(dish)"> €</span>
          </label>
          <label class="sold"><input v-model="dish.soldOut" type="checkbox"> Esaurito</label>
          <p v-if="!isValid(dish)" :id="`errore-${dish.slug}`" class="error">Scrivi un prezzo, per esempio 6,50.</p>
        </li>
      </ul>
    </div>

    <div class="result" role="group" aria-label="Anteprima del menu">
      <p class="place">Panmatto</p>
      <ul>
        <li v-for="dish in dishes" :key="dish.slug" :class="{ off: dish.soldOut }">
          <img :src="`/landing/${dish.slug}.webp`" width="300" height="300" alt="" loading="lazy">
          <div>
            <h3>{{ dish.name }}</h3>
            <p>{{ dish.text }}</p>
            <p class="cost"><span :key="dish.cents" class="value">{{ formatPrice(dish.cents) }}</span><span v-if="dish.soldOut" class="tag">Esaurito</span></p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
section { display: grid; gap: 40px; padding: var(--gap) var(--edge); }
.lead { max-width: 30ch; margin-top: 28px; }
.fields { margin-top: 24px; }
.fields li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 20px; padding: 12px 0; border-top: 2px solid var(--ink); }
.price { display: flex; flex: 1; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; font-weight: 600; }
.box { display: flex; flex: none; align-items: center; gap: 8px; }
.box input { width: 84px; height: 48px; padding: 0 12px; border: 2px solid var(--ink); border-radius: 10px; background: var(--paper); font-weight: 700; text-align: right; font-variant-numeric: tabular-nums; }
.box input:focus-visible { outline-offset: 0; }
.box input[aria-invalid="true"] { border-color: var(--error); }
.sold { display: flex; align-items: center; gap: 8px; min-height: 48px; cursor: pointer; }
.sold input { width: 22px; height: 22px; accent-color: var(--ink); }
.error { flex-basis: 100%; color: var(--error); font-size: .9375rem; }

/* L'anteprima ha lo stile del locale di esempio, non quello di Che Mangiamo. */
.result { justify-self: center; width: 100%; max-width: 420px; padding: 28px 18px 22px; border: 8px solid var(--ink); border-radius: 44px; background: #f4f4f4; color: #212121; }
.place { font-size: 1.5rem; font-weight: 800; letter-spacing: -.02em; }
.result ul { display: grid; gap: 12px; margin-top: 16px; }
.result li { display: grid; grid-template-columns: clamp(76px, 28%, 112px) minmax(0, 1fr); min-height: 112px; overflow: hidden; border-radius: 16px; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / .12); }
.result img { width: 100%; height: 100%; object-fit: cover; transition: opacity .2s, filter .2s; }
.result li div { padding: 12px 14px; }
.result h3 { font-size: 1rem; font-weight: 700; line-height: 1.25; }
.result li p { margin-top: 2px; color: #5c5c5c; font-size: .8125rem; line-height: 1.35; }
.result .cost { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-top: 8px; color: #212121; font-size: 1.125rem; font-weight: 750; font-variant-numeric: tabular-nums; }
.tag { font-size: .8125rem; font-weight: 650; }
.off img { filter: grayscale(1); opacity: .55; }
.off h3, .result .off .cost { color: #6b6b6b; }

@media (max-width: 374px) { .fields li { column-gap: 12px; } .price, .box { gap: 6px; } .box input { width: 64px; padding: 0 8px; } }
@media (min-width: 900px) {
  section { grid-template-columns: 6fr 5fr; align-items: center; column-gap: clamp(48px, 8vw, 120px); }
}
@media (prefers-reduced-motion: no-preference) {
  .value { animation: pop .35s cubic-bezier(.16, 1, .3, 1); transform-origin: left; }
  @keyframes pop { from { scale: 1.3 1; } }
}
</style>
