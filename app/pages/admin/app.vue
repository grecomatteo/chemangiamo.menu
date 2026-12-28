<script setup lang="ts">
import { PhArrowLeft, PhDotsThree, PhDotsThreeVertical, PhExport } from '@phosphor-icons/vue'
import '~/assets/admin.css'

/** Aiuto per mettere l'admin sul telefono. Non serve l'accesso: su iPhone conviene accedere dopo, dentro l'app. */
useAdminHead('Installa sul telefono')
const agent = useRequestHeader('user-agent') ?? (import.meta.client ? navigator.userAgent : '')
const device = ref<'iphone' | 'android' | 'computer'>(/iphone|ipad|ipod/i.test(agent) ? 'iphone' : /android/i.test(agent) ? 'android' : 'computer')
const devices = [['iphone', 'iPhone'], ['android', 'Android'], ['computer', 'Computer']] as const

interface InstallPrompt extends Event { prompt: () => Promise<{ outcome: string }> }
const store = () => window as unknown as { installPrompt?: InstallPrompt }
const canInstall = ref(false)
const installed = ref(false)
const qr = ref('')
const address = `${useRequestURL().origin}/admin/app`
const ready = () => canInstall.value = !!store().installPrompt
const done = () => installed.value = true

async function install() {
  const prompt = store().installPrompt
  if (!prompt) return
  // Si può usare una volta sola: dopo un "Annulla" restano i passi scritti.
  store().installPrompt = undefined
  canInstall.value = false
  await prompt.prompt()
}

onMounted(async () => {
  installed.value = window.matchMedia('(display-mode: standalone)').matches
  // Un iPad si presenta come un Mac, ma ha lo schermo a tocco.
  if (device.value === 'computer' && /mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1) device.value = 'iphone'
  ready()
  window.addEventListener('beforeinstallprompt', ready)
  window.addEventListener('appinstalled', done)
  const { default: QRCode } = await import('qrcode')
  qr.value = await QRCode.toDataURL(address, { margin: 1, width: 480 })
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeinstallprompt', ready)
  window.removeEventListener('appinstalled', done)
})
</script>

<template>
  <main class="admin">
    <div class="page">
      <header>
        <NuxtLink to="/admin" class="icon-btn" aria-label="Torna alla gestione"><PhArrowLeft :size="22" /></NuxtLink>
        <h1>Installa sul telefono</h1>
      </header>
      <div v-if="installed" class="done">
        <img :src="'/icona/180.png'" alt="" width="64" height="64">
        <p>Fatto. Da ora si apre dall’icona nella schermata Home, con la solita email e password.</p>
      </div>
      <template v-else>
        <p>Aggiunge un’icona alla schermata Home, per aprire la gestione con un tocco. Se preferisci il browser, funziona tutto allo stesso modo.</p>
        <div class="devices" role="group" aria-label="Dispositivo">
          <button v-for="[key, label] in devices" :key="key" type="button" :aria-pressed="device === key" @click="device = key">{{ label }}</button>
        </div>

        <ol v-if="device === 'iphone'">
          <li><span>Apri questa pagina in <strong>Safari</strong>.</span></li>
          <li><span>Tocca <PhDotsThree class="sign" :size="24" weight="bold" aria-hidden="true" /> accanto all’indirizzo, poi <strong>Condividi</strong> <PhExport class="sign" :size="20" aria-hidden="true" />. Se vedi già <strong>Condividi</strong> in basso, tocca quello.</span></li>
          <li><span>Scorri e tocca <strong>Aggiungi alla schermata Home</strong>.</span></li>
          <li><span>Lascia acceso <strong>Apri come app web</strong>, se c’è, e tocca <strong>Aggiungi</strong>.</span></li>
          <li><span>Apri la nuova icona e accedi da lì con email e password.</span></li>
        </ol>
        <template v-else-if="device === 'android'">
          <button v-if="canInstall" type="button" class="btn primary" @click="install">Installa</button>
          <ol v-else>
            <li><span>Apri questa pagina in <strong>Chrome</strong>.</span></li>
            <li><span>Tocca <PhDotsThreeVertical class="sign" :size="22" weight="bold" aria-hidden="true" /> in alto a destra.</span></li>
            <li><span>Tocca <strong>Aggiungi a schermata Home</strong> o <strong>Installa app</strong>, poi conferma.</span></li>
            <li><span>Apri la nuova icona. Se te lo chiede, accedi con email e password.</span></li>
          </ol>
        </template>
        <div v-else class="computer">
          <img v-if="qr" :src="qr" :alt="`QR code per ${address}`" width="200" height="200">
          <p>Inquadra il codice con il telefono: si apre questa pagina con i passi giusti.</p>
          <button v-if="canInstall" type="button" class="btn" @click="install">Installa su questo computer</button>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.page { display: grid; gap: 20px; max-width: 520px; margin: 0 auto; padding: 20px 16px calc(32px + env(safe-area-inset-bottom)); }
header { display: flex; align-items: center; gap: 4px; margin: -4px 0 0 -10px; }
.icon-btn { color: var(--ink); }
.devices { display: grid; grid-template-columns: repeat(3, 1fr); padding: 3px; border-radius: 10px; background: #e2e4e5; }
.devices button { min-height: 44px; border: 0; border-radius: 8px; background: none; font-weight: 600; color: var(--muted); }
.devices button[aria-pressed="true"] { background: var(--surface); color: var(--ink); }
ol { counter-reset: step; display: grid; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; }
li { counter-increment: step; display: flex; gap: 14px; padding: 14px 16px; }
li + li { border-top: 1px solid var(--line); }
li::before { content: counter(step); flex: none; width: 1ch; font-weight: 700; font-variant-numeric: tabular-nums; }
.sign { display: inline-block; vertical-align: -.3em; }
.computer { display: grid; justify-items: start; gap: 14px; }
.computer img { border: 1px solid var(--line); border-radius: 10px; }
.done { display: flex; gap: 16px; align-items: center; }
.done img { border-radius: 14px; }
</style>
