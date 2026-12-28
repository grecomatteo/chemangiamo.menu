<script setup lang="ts">
import { PASSWORD_MIN } from '#shared/schemas'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const { data } = useAdmin()
const { show } = useToast()
const current = ref('')
const next = ref('')
const error = ref('')
const busy = ref(false)

async function save() {
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/password', { method: 'POST', body: { current: current.value, next: next.value } })
    current.value = next.value = ''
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
    show(errorText(e))
  }
}
</script>

<template>
  <div class="page">
    <h1>Account</h1>
    <p>Hai effettuato l’accesso come <strong>{{ data?.email }}</strong>.</p>
    <form class="form" @submit.prevent="save">
      <h2>Cambia password</h2>
      <input type="text" class="sr-only" autocomplete="username" :value="data?.email" tabindex="-1" aria-hidden="true" readonly>
      <div class="field"><label for="current">Password attuale</label><input id="current" v-model="current" class="input" type="password" autocomplete="current-password" required></div>
      <div class="field">
        <label for="next">Nuova password</label>
        <input id="next" v-model="next" class="input" type="password" autocomplete="new-password" :minlength="PASSWORD_MIN" required>
        <p class="hint">Almeno {{ PASSWORD_MIN }} caratteri. Gli altri dispositivi collegati dovranno accedere di nuovo.</p>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn primary" :disabled="busy">Cambia password</button>
    </form>
    <button type="button" class="btn" @click="logOut">Esci</button>
  </div>
</template>

<style scoped>
.page { display: grid; gap: 20px; justify-items: start; }
.form { width: min(100%, 420px); padding-block: 20px; border-block: 1px solid var(--line); }
.form .btn { justify-self: start; }
strong { overflow-wrap: anywhere; }
</style>
