<script setup lang="ts">
import { plans } from '~/landing/content'

/** `place` arriva dall'insegna e `plan` dai prezzi: chi li ha già scelti non li riscrive. */
const place = defineModel<string>('place', { required: true })
const plan = defineModel<string>('plan', { required: true })
const contact = ref('')
const message = ref('')
const checked = ref(false)

const placeError = computed(() => place.value.trim() ? '' : 'Scrivi il nome del locale.')
const contactError = computed(() => {
  const text = contact.value.trim()
  const phone = /^[+\d][\d\s./-]{7,}$/.test(text)
  return phone || /^\S+@\S+\.\S{2,}$/.test(text) ? '' : 'Scrivi un numero di telefono o un’email, per esempio 333 123 4567.'
})
const form = useTemplateRef('form')
const done = ref(false)

/* Il modulo non spedisce ancora nulla: prima servono il recapito di chi lo riceve e l'informativa privacy. */
async function submit() {
  checked.value = true
  done.value = !placeError.value && !contactError.value
  await nextTick()
  form.value?.querySelector<HTMLElement>('[aria-invalid="true"], [role="status"]')?.focus()
}
</script>

<template>
  <section id="contatto">
    <div>
      <h2><LandingBlockText :lines="['CONSULENZA', 'GRATIS']" :height=".19" play="view" /></h2>
      <p class="lead">Lasciaci un recapito e ti ricontattiamo noi. Guardiamo insieme il menu che usi oggi e ti diciamo cosa cambieremmo.</p>
    </div>
    <form ref="form" novalidate @submit.prevent="submit">
      <p v-if="done" class="done" role="status" tabindex="-1">I dati sono a posto, ma questa è un’anteprima: il modulo non è ancora collegato e non abbiamo ricevuto nulla.</p>
      <template v-else>
        <div class="field">
          <label for="contact-place">Nome del locale</label>
          <input id="contact-place" v-model="place" maxlength="80" autocomplete="organization" :aria-invalid="checked && !!placeError" aria-describedby="contact-place-error">
          <p v-if="checked && placeError" id="contact-place-error" class="error">{{ placeError }}</p>
        </div>
        <div class="field">
          <label for="contact-reply">Telefono o email</label>
          <input id="contact-reply" v-model="contact" maxlength="120" :aria-invalid="checked && !!contactError" aria-describedby="contact-reply-error">
          <p v-if="checked && contactError" id="contact-reply-error" class="error">{{ contactError }}</p>
        </div>
        <fieldset>
          <legend>Cosa ti interessa</legend>
          <label v-for="option in [...plans.map(({ name }) => name), 'Non so ancora']" :key="option" class="option"><input v-model="plan" type="radio" name="plan" :value="option"><span>{{ option }}</span></label>
        </fieldset>
        <div class="field">
          <label for="contact-message">Altro da dirci? (facoltativo)</label>
          <textarea id="contact-message" v-model="message" rows="3" maxlength="1000" />
        </div>
        <button type="submit" class="button">Fatti ricontattare</button>
      </template>
    </form>
  </section>
</template>

<style scoped>
section { display: grid; gap: 40px; padding: var(--gap) var(--edge); background: var(--brand); }
.lead { max-width: 32ch; margin-top: 28px; }
form { display: grid; gap: 20px; align-content: start; }
.field { display: grid; gap: 8px; }
.field label, legend { padding: 0; font-size: 1.0625rem; font-weight: 600; }
.field input, textarea { width: 100%; min-height: 56px; padding: 14px 16px; border: 2px solid var(--ink); border-radius: var(--radius-m); background: var(--paper); }
textarea { resize: vertical; }
[aria-invalid="true"] { border-color: var(--danger) !important; }
.error { color: var(--danger-on-brand); font-weight: 600; }
fieldset { display: flex; flex-wrap: wrap; gap: 10px; min-width: 0; padding: 0; border: 0; }
legend { margin-bottom: 8px; }
.option { position: relative; cursor: pointer; }
.option input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.option span { display: grid; place-items: center; min-height: 48px; padding: 0 18px; border: 2px solid var(--ink); border-radius: var(--radius-m); font-weight: 600; }
.option input:checked + span { background: var(--ink); color: var(--brand); }
.option input:focus-visible + span { outline: 3px solid var(--ink); outline-offset: 3px; }
.button { justify-self: start; }
.done { padding: 24px; border: 2px solid var(--ink); border-radius: var(--radius-m); font-size: 1.1875rem; font-weight: 600; }
@media (min-width: 900px) { section { grid-template-columns: 1fr 1fr; column-gap: var(--column-gap); } }
</style>
