<script setup lang="ts">
import { PhCaretRight, PhDeviceMobile, PhEnvelopeSimple, PhKey, PhSignOut } from '@phosphor-icons/vue'
import { PASSWORD_MIN } from '#shared/schemas'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const { data, send } = useAdmin()
const { show } = useToast()
const current = ref('')
const next = ref('')
const error = ref('')
const busy = ref(false)

const emailOpen = ref(false)
const passwordOpen = ref(false)
watch([emailOpen, passwordOpen], () => {
  email.value = password.value = current.value = next.value = ''
  emailError.value = error.value = ''
})

const email = ref('')
const password = ref('')
const emailError = ref('')
const emailBusy = ref(false)

async function saveEmail() {
  emailBusy.value = true
  emailError.value = ''
  try {
    await send('/api/admin/email', 'POST', { password: password.value, email: email.value })
    emailOpen.value = false
    show('Email cambiata')
  }
  catch (e) {
    emailError.value = errorText(e)
  }
  finally {
    emailBusy.value = false
  }
}

async function save() {
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/password', { method: 'POST', body: { current: current.value, next: next.value } })
    passwordOpen.value = false
    show('Password cambiata')
  }
  catch (e) {
    error.value = errorText(e)
  }
  finally {
    busy.value = false
  }
}

async function logOut() {
  try {
    await $fetch('/api/admin/uscita', { method: 'POST', body: {} })
    data.value = null
    await navigateTo('/admin/accesso')
  }
  catch (e) {
    show(errorText(e, 'La rete non ha risposto. Riprova.'), true)
  }
}
</script>

<template>
  <div class="page">
    <h1>Account</h1>
    <div class="card rows">
      <button type="button" @click="emailOpen = true"><PhEnvelopeSimple :size="22" aria-hidden="true" /><span>Email<small>{{ data?.email }}</small></span><PhCaretRight :size="18" aria-hidden="true" /></button>
      <button type="button" @click="passwordOpen = true"><PhKey :size="22" aria-hidden="true" /><span>Password<small>Cambiala quando vuoi</small></span><PhCaretRight :size="18" aria-hidden="true" /></button>
      <NuxtLink to="/admin/app" class="install"><PhDeviceMobile :size="22" aria-hidden="true" /><span>Installa sul telefono<small>Un’icona nella schermata Home</small></span><PhCaretRight :size="18" aria-hidden="true" /></NuxtLink>
      <button type="button" @click="logOut"><PhSignOut :size="22" aria-hidden="true" /><span>Esci</span></button>
    </div>

    <AdminDialog v-model="emailOpen" title="Cambia email" :locked="emailBusy">
      <form class="form" @submit.prevent="saveEmail">
        <div class="field"><label for="email">Nuova email</label><input id="email" v-model="email" class="input" type="email" autocomplete="email" maxlength="200" required autofocus></div>
        <div class="field"><label for="password">La tua password</label><AdminPasswordInput id="password" v-model="password" autocomplete="current-password" /></div>
        <p class="hint">Da ora accedi con la nuova email. Gli altri dispositivi collegati dovranno accedere di nuovo.</p>
        <p v-if="emailError" class="error" role="alert">{{ emailError }}</p>
        <div class="dialog-actions"><button class="btn primary" :disabled="emailBusy">{{ emailBusy ? 'Salvataggio…' : 'Cambia email' }}</button></div>
      </form>
    </AdminDialog>
    <AdminDialog v-model="passwordOpen" title="Cambia password" :locked="busy">
      <form class="form" @submit.prevent="save">
        <input type="text" class="sr-only" autocomplete="username" :value="data?.email" tabindex="-1" aria-hidden="true" readonly>
        <div class="field"><label for="current">Password attuale</label><AdminPasswordInput id="current" v-model="current" autocomplete="current-password" /></div>
        <div class="field">
          <label for="next">Nuova password</label>
          <AdminPasswordInput id="next" v-model="next" autocomplete="new-password" :minlength="PASSWORD_MIN" />
          <p class="hint">Almeno {{ PASSWORD_MIN }} caratteri. Gli altri dispositivi collegati dovranno accedere di nuovo.</p>
        </div>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div class="dialog-actions"><button class="btn primary" :disabled="busy">{{ busy ? 'Salvataggio…' : 'Cambia password' }}</button></div>
      </form>
    </AdminDialog>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 16px; }
.rows { display: grid; overflow: hidden; }
.rows > * { display: flex; align-items: center; gap: 14px; min-height: 64px; padding: 10px 16px; border: 0; background: none; font-weight: 600; text-align: left; text-decoration: none; }
.rows > * + * { border-top: 1px solid var(--line); }
.rows > :hover { background: var(--hover); }
.rows > :focus-visible { outline-offset: -2px; }
.rows svg { flex: none; color: var(--muted); }
span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
small { display: block; font-size: var(--text-s); font-weight: 400; color: var(--muted); }
@media (display-mode: standalone) { .install { display: none; } }
</style>
