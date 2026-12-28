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
    <div class="edit">
      <h2>Cambia un prezzo, qui</h2>
      <p class="lead">Scrivi una cifra o segna un piatto come esaurito. Il menu accanto si aggiorna, come quello che vedono i clienti al tavolo.</p>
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
      <p class="note">È una prova: quello che scrivi resta in questa pagina.</p>
    </div>

    <div class="result" role="group" aria-label="Anteprima del menu">
      <p class="place">Panmatto</p>
      <ul>
        <li v-for="dish in dishes" :key="dish.slug" :class="{ off: dish.soldOut }">
          <img :src="`/landing/${dish.slug}.webp`" width="400" height="300" alt="" loading="lazy">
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
.lead { max-width: 44ch; margin-top: 20px; color: var(--muted); }
.fields { margin-top: 28px; }
.fields li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 20px; padding: 14px 0; border-top: 1px solid var(--line); }
.price { display: flex; flex: 1; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; font-weight: 650; }
.box { display: flex; flex: none; align-items: center; gap: 8px; }
.box input { width: 84px; height: 48px; padding: 0 12px; border: 1px solid var(--muted); border-radius: 10px; background: var(--paper); font-weight: 650; text-align: right; font-variant-numeric: tabular-nums; }
.box input:focus-visible { outline-offset: 0; }
.box input[aria-invalid="true"] { border-color: #b3170b; }
.sold { display: flex; align-items: center; gap: 8px; min-height: 48px; cursor: pointer; }
.sold input { width: 22px; height: 22px; accent-color: var(--ink); }
.error { flex-basis: 100%; color: #b3170b; font-size: .9375rem; }
.note { padding-top: 14px; border-top: 1px solid var(--line); color: var(--muted); font-size: .9375rem; }

/* L'anteprima usa i colori del locale demo, non quelli di Che Mangiamo. */
.result { justify-self: center; width: 100%; max-width: 400px; padding: 24px 18px; border-radius: 36px; background: #f4f4f4; color: #212121; font-family: "CM Testi", sans-serif; box-shadow: 0 0 0 1px rgb(0 0 0 / .1); }
.place { font-size: 1.5rem; font-weight: 800; letter-spacing: -.02em; }
.result ul { display: grid; gap: 12px; margin-top: 16px; }
.result li { display: grid; grid-template-columns: 116px 1fr; overflow: hidden; border-radius: 16px; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / .12); }
.result img { width: 100%; height: 100%; object-fit: cover; transition: opacity .2s, filter .2s; }
.result li div { padding: 12px 14px; }
.result h3 { font-size: 1rem; }
.result li p { margin-top: 2px; color: #5c5c5c; font-size: .8125rem; line-height: 1.35; }
.result .cost { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-top: 8px; color: #212121; font-size: 1.125rem; font-weight: 750; font-variant-numeric: tabular-nums; }
.tag { font-size: .8125rem; font-weight: 650; }
.off img { filter: grayscale(1); opacity: .55; }
.off h3, .result .off .cost { color: #6b6b6b; }

@media (min-width: 900px) {
  section { grid-template-columns: 7fr 5fr; align-items: center; column-gap: clamp(48px, 8vw, 120px); }
}
@media (prefers-reduced-motion: no-preference) {
  .value { animation: pop .3s ease-out; transform-origin: left; }
  @keyframes pop { from { scale: 1.25; } }
}
</style>
