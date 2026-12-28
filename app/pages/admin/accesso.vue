<script setup lang="ts">
import '~/assets/admin.css'

const { load } = useAdmin()
useAdminHead('Accedi')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/accesso', { method: 'POST', body: { email: email.value, password: password.value } })
    await load()
    await navigateTo('/admin')
  }
  catch (e) {
    error.value = errorText(e, 'La rete non ha risposto. Riprova.')
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="admin login">
    <form class="form" method="post" @submit.prevent="submit">
      <img :src="'/icona/180.png'" alt="" width="64" height="64">
      <h1>Gestisci il tuo menu</h1>
      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model="email" class="input" type="email" autocomplete="username" required>
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input id="password" v-model="password" class="input" type="password" autocomplete="current-password" required>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn primary" :disabled="busy">{{ busy ? 'Accesso in corso…' : 'Accedi' }}</button>
      <p class="hint">Password dimenticata? Scrivici e te ne diamo una nuova.</p>
      <NuxtLink to="/admin/app" class="install">Installa sul telefono</NuxtLink>
    </form>
  </main>
</template>

<style scoped>
.login { display: grid; align-content: center; justify-items: center; padding: 24px 20px; }
img { border-radius: 14px; }
.install { justify-self: start; padding-block: 10px; font-size: .9375rem; }
@media (display-mode: standalone) { .install { display: none; } }
form { width: min(100%, 380px); }
</style>
