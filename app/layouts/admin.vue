<script setup lang="ts">
import { PhForkKnife, PhWifiSlash, PhQrCode, PhStorefront, PhUser } from '@phosphor-icons/vue'
import '~/assets/admin.css'

const { data, unreachable, refresh } = useAdmin()
const route = useRoute()
const { message, failed } = useToast()
const tabs = [
  { to: '/admin', label: 'Menu', icon: PhForkKnife },
  { to: '/admin/locale', label: 'Locale', icon: PhStorefront },
  { to: '/admin/qr', label: 'QR code', icon: PhQrCode },
  { to: '/admin/account', label: 'Account', icon: PhUser },
]
const isActive = (to: string) => to === '/admin' ? route.path === to || /^\/admin\/(piatto|importa)/.test(route.path) : route.path === to
useAdminHead(() => data.value ? `Gestione · ${data.value.restaurant.name}` : 'Gestione')

// Sul telefono la pagina resta aperta per giorni: quando si torna, i dati si rileggono. Nella scheda di un piatto no, si sta scrivendo.
const visible = () => document.visibilityState === 'visible' && !route.meta.focus && refresh()
const lost = () => unreachable.value = true
const retry = () => unreachable.value && document.visibilityState === 'visible' && refresh()
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (!navigator.onLine) lost()
  document.addEventListener('visibilitychange', visible)
  window.addEventListener('online', refresh)
  window.addEventListener('offline', lost)
  timer = setInterval(retry, 10_000)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', visible)
  window.removeEventListener('online', refresh)
  window.removeEventListener('offline', lost)
  clearInterval(timer)
})
</script>

<template>
  <div class="admin" :class="{ 'has-tabs': !route.meta.focus }">
    <NuxtLoadingIndicator color="#17191b" />
    <nav class="tabs" :class="{ focus: route.meta.focus }" aria-label="Gestione">
      <p class="who">{{ data?.restaurant.name }}</p>
      <NuxtLink v-for="tab in tabs" :key="tab.to" :to="tab.to" :aria-current="isActive(tab.to) ? 'page' : undefined">
        <component :is="tab.icon" :size="22" :weight="isActive(tab.to) ? 'fill' : 'regular'" aria-hidden="true" />{{ tab.label }}
      </NuxtLink>
    </nav>
    <main>
      <p class="offline" role="status"><span v-if="unreachable"><PhWifiSlash :size="20" aria-hidden="true" />Connessione assente: le modifiche non si salvano.</span></p>
      <slot />
    </main>
    <p class="toast" role="status" :class="{ show: message, failed }">{{ message }}</p>
  </div>
</template>

<style scoped>
main { max-width: 760px; margin: 0 auto; padding: 20px 16px 24px; }
.has-tabs main { padding-bottom: calc(var(--tabs) + 24px); }
.tabs { position: fixed; inset: auto 0 0; z-index: 3; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; height: var(--tabs); padding-bottom: env(safe-area-inset-bottom); background: var(--surface); border-top: 1px solid var(--line); }
.tabs.focus { display: none; }
.tabs a { display: grid; justify-items: center; align-content: center; gap: 2px; font-size: .75rem; font-weight: 600; text-decoration: none; color: var(--muted); }
.tabs a[aria-current] { color: var(--ink); }
.who { display: none; }
.toast { position: fixed; z-index: 5; left: 50%; bottom: calc(var(--tabs) + 16px); transform: translate(-50%, 8px); padding: 10px 16px; border-radius: 8px; background: var(--ink); color: #fff; font-weight: 600; font-size: .9375rem; opacity: 0; pointer-events: none; transition: opacity .16s, transform .16s; width: max-content; max-width: calc(100vw - 32px); }
.toast.failed { background: var(--danger); }
.offline { position: sticky; top: 8px; z-index: 3; }
.offline span { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; padding: 12px 14px; border-radius: 8px; background: var(--ink); color: #fff; font-weight: 600; font-size: .9375rem; }
.offline svg { flex: none; }
.toast.show { opacity: 1; transform: translate(-50%, 0); }
@media (min-width: 900px) {
  .admin { display: grid; grid-template-columns: 232px 1fr; }
  .tabs, .tabs.focus { position: sticky; top: 0; display: flex; flex-direction: column; gap: 2px; height: 100dvh; padding: 20px 12px; border: 0; border-right: 1px solid var(--line); }
  .who { display: block; padding: 0 12px 16px; font-weight: 700; overflow-wrap: anywhere; }
  .tabs a { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 12px; border-radius: 8px; font-size: .9375rem; }
  .tabs a[aria-current] { background: var(--page); }
  main, .has-tabs main { width: 100%; padding: 32px 32px 40px; }
  .toast { bottom: 24px; }
}
@media print { .tabs, .toast { display: none; } }
</style>
