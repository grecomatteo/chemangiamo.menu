<script setup lang="ts">
import '~/assets/admin.css'

const { load } = useAdmin()
useAdminHead('Accedi', '#ffcd12')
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
      <img :src="'/icona/180.png'" alt="" width="72" height="72">
      <h1>Gestisci il tuo menu</h1>
      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model="email" class="input" type="email" autocomplete="username" required>
      </div>
      <div class="field">
        <label for="password">Password</label>
        <AdminPasswordInput id="password" v-model="password" autocomplete="current-password" />
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="btn primary" :disabled="busy">{{ busy ? 'Accesso in corso…' : 'Accedi' }}</button>
      <p class="help">Password dimenticata? Scrivici e te ne diamo una nuova.</p>
      <NuxtLink to="/admin/app" class="install">Installa sul telefono</NuxtLink>
    </form>
  </main>
</template>

<style scoped>
.login { display: grid; align-content: center; justify-items: center; padding: 24px 20px; background: var(--brand); }
form { width: min(100%, 380px); gap: 16px; }
img { border-radius: 16px; }
.login h1 { margin-bottom: 8px; font-family: var(--font-block); font-stretch: 130%; font-size: 2.25rem; font-weight: 400; letter-spacing: 0; line-height: 1; text-transform: uppercase; }
.login :deep(.input) { border-color: var(--ink); }
.btn { min-height: 48px; }
.error { color: var(--danger-on-brand); }
.help { font-size: var(--text-s); }
.install { justify-self: start; padding-block: 12px; margin-top: -12px; font-size: var(--text-s); font-weight: 600; }
@media (display-mode: standalone) { .install { display: none; } }
</style>
