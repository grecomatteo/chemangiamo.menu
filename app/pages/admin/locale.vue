<script setup lang="ts">
import { parsePrice, priceToInput } from '#shared/price'
import type { RestaurantInput } from '#shared/schemas'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const { data, send } = useAdmin()
const { show } = useToast()

const { coverChargeCents, ...profile } = data.value!.restaurant
const form = reactive({ ...profile, coverCharge: coverChargeCents === null ? '' : priceToInput(coverChargeCents) })
const uploadingLogo = ref(false)
const uploadingCover = ref(false)
const busy = ref(false)
const error = ref('')

function toInput(): RestaurantInput {
  const { logo, cover, coverCharge, ...fields } = form
  const cents = coverCharge.trim() ? parsePrice(coverCharge) : null
  if (coverCharge.trim() && cents === null) throw new Error(`“${coverCharge}” non è un prezzo. Scrivi per esempio 2,00.`)
  return {
    ...fields, instagram: fields.instagram.trim().replace(/^@/, ''), coverChargeCents: cents, logoId: logo?.id ?? null, coverId: cover?.id ?? null,
  }
}
let saved = toInput()

async function save() {
  error.value = ''
  busy.value = true
  try {
    const input = toInput()
    await send('/api/admin/ristorante', 'PUT', changedFields(saved, input))
    saved = input
    show('Salvato')
  }
  catch (e) {
    error.value = e instanceof Error && !('statusCode' in e) ? e.message : errorText(e)
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="form" :inert="busy" @submit.prevent="save">
    <h1>Il tuo locale</h1>
    <AdminPhotoField v-model="form.cover" v-model:busy="uploadingCover" label="Foto di copertina" hint="La prima cosa che si vede: la sala, il forno, un piatto." />
    <AdminPhotoField v-model="form.logo" v-model:busy="uploadingLogo" label="Logo" hint="Meglio un PNG con lo sfondo trasparente." contain />
    <div class="field"><label for="name">Nome</label><input id="name" v-model="form.name" class="input" maxlength="80" required></div>
    <div class="field"><label for="tagline">Frase di presentazione</label><input id="tagline" v-model="form.tagline" class="input" maxlength="120"></div>
    <div class="field"><label for="address">Indirizzo</label><input id="address" v-model="form.address" class="input" maxlength="160"></div>
    <div class="field"><label for="phone">Telefono</label><input id="phone" v-model="form.phone" class="input" type="tel" maxlength="30"></div>
    <div class="field"><label for="hours">Orari</label><textarea id="hours" v-model="form.hours" class="input" maxlength="400" /></div>
    <div class="field"><label for="instagram">Instagram</label><input id="instagram" v-model="form.instagram" class="input" maxlength="31" placeholder="nomeutente" autocapitalize="off"></div>
    <div class="field"><label for="charge">Coperto a persona, in euro</label><input id="charge" v-model="form.coverCharge" class="input short" inputmode="decimal" placeholder="Nessuno"></div>
    <div class="field"><label for="note">Nota in fondo al menu</label><textarea id="note" v-model="form.note" class="input" maxlength="500" /></div>
    <div class="savebar">
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn primary" :disabled="busy || uploadingLogo || uploadingCover">{{ busy ? 'Salvataggio…' : 'Salva' }}</button>
    </div>
  </form>
</template>

<style scoped>
.short { width: 140px; }
.savebar { flex-wrap: wrap; }
.savebar .error { flex-basis: 100%; }
</style>
